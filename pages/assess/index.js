const config = require('../../data/assessment.js')
const { createSession } = require('../../utils/assessment-flow.js')
const { getStageView } = require('../../utils/assessment-stage.js')
const { resolveStageId } = require('../../utils/assessment-navigation.js')
const { loadDraft, saveDraft } = require('../../services/assessment-storage.js')

Page({
  data: {
    stages: config.stages, accentColor: config.accentColor, activeIndex: 0,
    image: config.transition.image, stageTitle: '', ready: false,
    previousComplete: false, completionTitle: '', pendingDescription: '', reviewStageId: '', reviewLabel: '', labels: config.labels
  },

  onLoad(options = {}) {
    wx.setNavigationBarTitle({ title: config.brandTitle })
    this._navigating = false
    this._viewReady = false
    this._active = false
    this._stageIndex = config.stages.findIndex(stage => stage.id === resolveStageId(config, options.stage))
    this._stageId = config.stages[this._stageIndex].id
    const previous = options.from ? config.stages.findIndex(stage => stage.id === resolveStageId(config, options.from)) : -1
    this._previousIndex = previous < 0 ? Math.max(0, this._stageIndex - 1) : previous
    if (!options.stage) saveDraft(wx, createSession(config))
    const session = createSession(config, loadDraft(wx))
    this.setData({
      activeIndex: this._previousIndex,
      ...getStageView(config, session, this._stageIndex, this._previousIndex)
    })
  },

  onShow() {
    this._active = true
    if (this._viewReady) this.startTransition()
  },

  onReady() {
    this._viewReady = true
    if (this._active) this.startTransition()
  },

  onHide() { this.clearTransition() },
  onUnload() { this.clearTransition() },

  startTransition() {
    if (!this._active || !this._viewReady) return
    clearTimeout(this._animationTimer)
    clearTimeout(this._questionTimer)
    this._animationTimer = setTimeout(() => {
      this.setData({ activeIndex: this._stageIndex })
    }, config.transition.animationDelay)
    if (this.data.ready) {
      this._questionTimer = setTimeout(() => this.openQuestions(), config.transition.duration)
    }
  },

  clearTransition() {
    this._active = false
    clearTimeout(this._animationTimer)
    clearTimeout(this._questionTimer)
  },

  openQuestions() { this.redirectToQuestions(this._stageId) },
  onReview() { if (this.data.reviewStageId) this.redirectToQuestions(this.data.reviewStageId) },

  redirectToQuestions(stageId) {
    if (!this._active || this._navigating) return
    this._navigating = true
    wx.redirectTo({
      url: `/pages/assess/question?stage=${encodeURIComponent(stageId)}`,
      fail: () => { this._navigating = false }
    })
  }
})
