const { validateAnswer, normalizeMultipleSelection } = require('./assessment-answers.js')

function getVisibleQuestions(config, answers, stageId) {
  return config.questions.filter(question => {
    if (stageId && question.stageId !== stageId) return false
    const condition = question.visibleWhen
    return !condition || answers[condition.questionId] === condition.equals
  })
}

// 条件变化或恢复草稿时，移除隐藏答案与失效的完成标记。
function normalizeSession(config, session) {
  const visible = getVisibleQuestions(config, session.answers)
  const answers = {}
  visible.forEach(question => {
    if (Object.prototype.hasOwnProperty.call(session.answers, question.id)) {
      answers[question.id] = question.type === 'multiple'
        ? normalizeMultipleSelection(question, session.answers[question.id]) : session.answers[question.id]
    }
  })
  const confirmed = visible.filter(question =>
    session.confirmed.includes(question.id) && validateAnswer(question, session.answers[question.id])
  ).map(question => question.id)
  const currentQuestion = visible.find(question => question.id === session.currentQuestionId) || visible[0]
  const stageIds = new Set(config.stages.map(stage => stage.id))
  const deferredStages = Array.from(new Set(session.deferredStages || [])).filter(id => stageIds.has(id))
  return { answers, confirmed, currentQuestionId: currentQuestion ? currentQuestion.id : '', deferredStages }
}

function createSession(config, saved) {
  return normalizeSession(config, {
    answers: saved && saved.answers && typeof saved.answers === 'object' ? saved.answers : {},
    confirmed: saved && Array.isArray(saved.confirmed) ? saved.confirmed : [],
    currentQuestionId: saved && saved.currentQuestionId,
    deferredStages: saved && Array.isArray(saved.deferredStages) ? saved.deferredStages : []
  })
}

function updateCurrentAnswer(config, session, value) {
  const current = config.questions.find(question => question.id === session.currentQuestionId)
  return normalizeSession(config, {
    ...session, answers: { ...session.answers, [session.currentQuestionId]: value },
    confirmed: session.confirmed.filter(id => id !== session.currentQuestionId),
    deferredStages: (session.deferredStages || []).filter(id => !current || id !== current.stageId)
  })
}

function confirmCurrentAnswer(config, session) {
  const visible = getVisibleQuestions(config, session.answers)
  const question = visible.find(item => item.id === session.currentQuestionId)
  const questions = visible.filter(item => question && item.stageId === question.stageId)
  const index = questions.findIndex(item => item.id === session.currentQuestionId)
  if (!validateAnswer(question, session.answers[session.currentQuestionId])) {
    return { session, error: question ? question.errorMessage || '请完成当前题目' : '题目不存在' }
  }
  const confirmed = Array.from(new Set([...session.confirmed, question.id]))
  const next = questions[index + 1]
  return {
    session: normalizeSession(config, { ...session, confirmed, currentQuestionId: next ? next.id : question.id }),
    error: ''
  }
}

function previousQuestion(config, session) {
  const questions = getVisibleQuestions(config, session.answers)
  const index = questions.findIndex(question => question.id === session.currentQuestionId)
  return { ...session, currentQuestionId: questions.length ? questions[Math.max(0, index - 1)].id : '' }
}

function isStageComplete(config, session, stageId) {
  const questions = getVisibleQuestions(config, session.answers, stageId)
  return questions.length > 0 && questions.every(question => session.confirmed.includes(question.id))
}

function getNextStage(config, stageId) {
  const index = config.stages.findIndex(stage => stage.id === stageId)
  return index < 0 ? null : config.stages[index + 1] || null
}

module.exports = {
  getVisibleQuestions, validateAnswer, createSession, updateCurrentAnswer,
  confirmCurrentAnswer, previousQuestion, isStageComplete, getNextStage
}
