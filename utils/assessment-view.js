const { getVisibleQuestions, isStageComplete } = require('./assessment-flow.js')
const { getQuestionProgress } = require('./assessment-progress.js')
const { validateAnswer } = require('./assessment-answers.js')

function getQuestionView(config, session) {
  const question = config.questions.find(item => item.id === session.currentQuestionId)
  const questions = question ? getVisibleQuestions(config, session.answers, question.stageId) : []
  const questionIndex = questions.findIndex(item => item.id === session.currentQuestionId)
  const stage = config.stages.find(item => question && item.id === question.stageId)
  const visibleQuestions = getVisibleQuestions(config, session.answers)
  const overallProgress = getQuestionProgress(visibleQuestions, session.confirmed)
  const answer = question ? session.answers[question.id] : undefined
  const selected = Array.isArray(answer) ? answer : [answer]
  const displayQuestion = question ? { ...question } : null
  if (question && question.options) {
    displayQuestion.options = question.options.map(option => ({ ...option, selected: selected.includes(option.value) }))
  }
  return {
    question: displayQuestion,
    answerValue: answer != null && !Array.isArray(answer) ? String(answer) : '',
    selectedCount: Array.isArray(answer) ? answer.length : 0,
    answerValid: validateAnswer(question, answer),
    isFinalQuestion: !!question && question.id === visibleQuestions[visibleQuestions.length - 1].id,
    questionNumber: questionIndex + 1, questionCount: questions.length,
    hasPrevious: getVisibleQuestions(config, session.answers).findIndex(item => item.id === session.currentQuestionId) > 0,
    progress: getQuestionProgress(questions, session.confirmed),
    overallProgress, progressText: Math.round(overallProgress) + '%',
    progressLabel: '问卷完成进度',
    stageComplete: stage ? isStageComplete(config, session, stage.id) : false,
    confirmLabel: question && question.confirmLabel || (questionIndex === questions.length - 1
      ? stage && stage.finishLabel || config.labels.finish : config.labels.next)
  }
}

module.exports = { getQuestionView }
