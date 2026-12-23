const assert = require('node:assert/strict')
const test = require('node:test')
const { getQuestionProgress } = require('../../utils/assessment-progress.js')
const questions = ['gender', 'age', 'weight', 'height'].map(id => ({ id }))

test('没有答案或没有题目时进度为 0', () => {
  assert.equal(getQuestionProgress(questions, []), 0)
  assert.equal(getQuestionProgress([], []), 0)
})

test('增加题目时，进度分母自动变化', () => {
  assert.equal(getQuestionProgress(questions, ['gender']), 25)
  assert.equal(getQuestionProgress([...questions, { id: 'status' }], ['gender']), 20)
})

test('重复与隐藏题目的完成标记不会虚增进度', () => {
  assert.equal(getQuestionProgress(questions, ['gender', 'gender', 'hidden']), 25)
})

test('全部可见题目确认后才达到 100', () => {
  assert.equal(getQuestionProgress(questions, ['gender', 'age', 'weight']), 75)
  assert.equal(getQuestionProgress(questions, questions.map(question => question.id)), 100)
})
