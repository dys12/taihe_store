const config = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')
const { getQuestionView } = require('../../utils/assessment-view.js')
const { loadDraft, saveDraft } = require('../../services/assessment-storage.js')
const { toggleMultipleSelection } = require('../../utils/assessment-answers.js')
const { resolveStageId } = require('../../utils/assessment-navigation.js')
const { buildAssessmentSubmission } = require('../../utils/assessment-submission.js')
const { submitAssessment } = require('../../services/assessment-submission.js')

Page({
  data: {
    question: null, answerValue: '', progress: 0, hasPrevious: false,
    progressLabel: '', confirmLabel: '', accentColor: config.accentColor,
    previousLabel: config.labels.previous, selectedCount: 0, notice: '', submitting: false,
    overallProgress: 0, progressText: '0%', answerValid: false, submissionResult: null, submissionLabels: config.submission
  },

  onLoad(options = {}) {
    wx.setNavigationBarTitle({ title: config.brandTitle })
    this._navigating = false
    this._config = config
    this._requestId = 0
    this._destroyed = false
    this._submissionPending = false
    const session = flow.createSession(config, loadDraft(wx))
    const stageId = resolveStageId(config, options.stage)
    const current = config.questions.find(question => question.id === session.currentQuestionId)
    if (!current || current.stageId !== stageId) {
      const first = flow.getVisibleQuestions(config, session.answers, stageId)[0]
      if (!first) return wx.redirectTo({ url: `/pages/assess/index?stage=${encodeURIComponent(stageId)}` })
      session.currentQuestionId = first.id
    }
    this.renderSession(session)
  },

  renderSession(session) {
    this._session = session
    saveDraft(wx, session)
    this.setData(getQuestionView(this._config, session))
  },

  onChoice(e) {
    if (this._navigating || this._submissionPending || this.data.submissionResult || e.detail.questionId !== this._session.currentQuestionId) return
    if (this.data.question.type === 'multiple') return this.onMultipleChoice(e.detail.value)
    if (!flow.validateAnswer(this.data.question, e.detail.value)) return
    this._session = flow.updateCurrentAnswer(this._config, this._session, e.detail.value)
    this.commitAnswer()
  },

  onMultipleChoice(value) {
    const result = toggleMultipleSelection(this.data.question, this._session.answers[this._session.currentQuestionId], value)
    if (result.error) return wx.showToast({ title: result.error, icon: 'none' })
    this.setData({ notice: '' })
    const session = flow.createSession(this._config, this._session)
    this.renderSession(flow.updateCurrentAnswer(this._config, session, result.value))
  },

  onInputChange(e) {
    if (this._navigating || this._submissionPending || this.data.submissionResult || e.detail.questionId !== this._session.currentQuestionId) return
    this.setData({ notice: '' })
    this.renderSession(flow.updateCurrentAnswer(this._config, this._session, e.detail.value))
  },

  onConfirm(e) {
    if (this._navigating || this.data.submitting || this.data.submissionResult || e.detail.questionId !== this._session.currentQuestionId) return
    if (this.data.isFinalQuestion) return this.submitQuestionnaire()
    return this.commitAnswer()
  },

  cancelSubmission() {
    this._requestId += 1
    this.setData({ submitting: false, notice: '' })
  },

  async submitQuestionnaire() {
    const candidate = flow.confirmCurrentAnswer(this._config, this._session)
    if (candidate.error) return wx.showToast({ title: candidate.error, icon: 'none' })
    let payload
    try {
      payload = buildAssessmentSubmission(this._config, candidate.session)
    } catch (error) {
      if (error.questionId) this.renderSession({ ...this._session, currentQuestionId: error.questionId })
      return wx.showToast({ title: error.message, icon: 'none' })
    }
    const requestId = ++this._requestId
    this._submissionPending = true
    this.setData({ submitting: true, notice: '' })
    try {
      const result = await submitAssessment(payload, wx)
      if (this._destroyed || requestId !== this._requestId) return
      if (!result || result.status !== 'saved-local') throw new Error('Unexpected submission status')
      // 持久化成功后才确认最后一题，避免失败时出现虚假的100%。
      this.renderSession(candidate.session)
      this.setData({ submissionResult: result })
    } catch (error) {
      if (!this._destroyed && requestId === this._requestId) this.setData({ notice: config.submission.errorMessage })
    } finally {
      this._submissionPending = false
      if (!this._destroyed && requestId === this._requestId) this.setData({ submitting: false })
    }
  },

  onReviewSubmission() { this.setData({ submissionResult: null, notice: '' }) },

  onHide() { this.cancelSubmission() },
  onUnload() { this._destroyed = true; this._requestId += 1 },

  commitAnswer() {
    const stageId = this.data.question.stageId
    const questions = flow.getVisibleQuestions(this._config, this._session.answers, stageId)
    const isLastInStage = this._session.currentQuestionId === questions[questions.length - 1].id
    const result = flow.confirmCurrentAnswer(this._config, this._session)
    if (result.error) return wx.showToast({ title: result.error, icon: 'none' })
    this.renderSession(result.session)
    if (isLastInStage && flow.isStageComplete(this._config, result.session, stageId)) this.finishStage(stageId)
  },

  onPreviousQuestion() {
    if (!this._navigating && !this._submissionPending && !this.data.submissionResult) {
      this.setData({ notice: '' })
      this.renderSession(flow.previousQuestion(this._config, this._session))
    }
  },

  finishStage(stageId) {
    const next = flow.getNextStage(this._config, stageId)
    if (!next || this._navigating) return
    this._navigating = true
    wx.redirectTo({
      url: `/pages/assess/index?stage=${encodeURIComponent(next.id)}&from=${encodeURIComponent(stageId)}`,
      fail: () => { this._navigating = false }
    })
  }
})
