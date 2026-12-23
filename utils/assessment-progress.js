/** 只统计实际显示的题目，输入题确认通过后才计入完成数。 */
function getQuestionProgress(questions, confirmed) {
  if (!questions.length) return 0
  const completed = new Set(confirmed)
  const completedCount = questions.filter(question => completed.has(question.id)).length
  return Number((completedCount / questions.length * 100).toFixed(2))
}

module.exports = { getQuestionProgress }
