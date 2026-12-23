const { createSession, getVisibleQuestions } = require('./assessment-flow.js')
const { validateAnswer } = require('./assessment-answers.js')

/** 校验完整问卷并生成独立快照；与存储方式、页面跳转无关。 */
function buildAssessmentSubmission(config, session) {
  const normalized = createSession(config, session)
  const questions = getVisibleQuestions(config, normalized.answers)
  const missing = questions.find(question => !normalized.confirmed.includes(question.id) ||
    !validateAnswer(question, normalized.answers[question.id]))
  if (!questions.length || missing) {
    const error = new Error('请先完成所有题目')
    error.questionId = missing ? missing.id : ''
    throw error
  }
  const answers = {}
  questions.forEach(question => {
    const value = normalized.answers[question.id]
    answers[question.id] = Array.isArray(value) ? value.slice() : question.type === 'text' ? value.trim() : value
  })
  return {
    schemaVersion: 1, brandTitle: config.brandTitle, answers,
    questionIds: questions.map(question => question.id), deferredStages: normalized.deferredStages.slice()
  }
}

module.exports = { buildAssessmentSubmission }
