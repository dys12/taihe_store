const test = require('node:test')
const assert = require('node:assert/strict')
const questions = require('../../data/assessment-lifestyle.js')
const { validateAnswer, toggleMultipleSelection, normalizeMultipleSelection } = require('../../utils/assessment-answers.js')
const base = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')
const { getQuestionView } = require('../../utils/assessment-view.js')
const { getStageView } = require('../../utils/assessment-stage.js')
const config = base

test('生活习惯共26道唯一问题，鱼或海鲜与防晒的重复截图各只录入一次', () => {
  assert.equal(questions.length, 26)
  assert.equal(new Set(questions.map(question => question.id)).size, 26)
  assert.equal(new Set(questions.map(question => question.title.replace(/\s/g, ''))).size, 26)
  assert.equal(questions.filter(question => question.id === 'seafoodServings').length, 1)
  assert.equal(questions.filter(question => question.id === 'sunProtection').length, 1)
  assert(questions.every(question => question.stageId === 'lifestyle'))
})

test('所有题目有唯一选项，单选和多选均可用当前校验器完成', () => {
  assert.equal(questions.filter(question => question.type === 'multiple').length, 6)
  assert.equal(questions.filter(question => question.layout === 'binary').length, 6)
  for (const question of questions) {
    assert.equal(new Set(question.options.map(option => option.value)).size, question.options.length, question.id)
    assert.equal(validateAnswer(question, question.type === 'multiple' ? [question.options[0].value] : question.options[0].value), true, question.id)
  }
})

test('以上都没有等选项与具体选项互斥，仍可取消和重新选择', () => {
  const exclusiveQuestions = questions.filter(question => question.options.some(option => option.exclusive))
  assert.equal(exclusiveQuestions.length, 5)
  for (const question of exclusiveQuestions) {
    const none = question.options.find(option => option.exclusive).value
    const first = question.options[0].value
    assert.deepEqual(toggleMultipleSelection(question, [first], none).value, [none], question.id)
    assert.deepEqual(toggleMultipleSelection(question, [none], first).value, [first], question.id)
    assert.deepEqual(toggleMultipleSelection(question, [none], none).value, [], question.id)
    assert.equal(validateAnswer(question, [none, first]), false, question.id)
    assert.deepEqual(normalizeMultipleSelection(question, [first, none]), [none], question.id)
  }
})

test('饮品最多选3项，其他未设置上限的多选题可以选择多个具体选项', () => {
  const drinks = questions.find(question => question.id === 'usualDrinks')
  assert.equal(validateAnswer(drinks, drinks.options.slice(0, 4).map(option => option.value)), false)
  assert.equal(toggleMultipleSelection(drinks, drinks.options.slice(0, 3).map(option => option.value), drinks.options[3].value).error, '最多选择3项饮料')
  const habits = questions.find(question => question.id === 'eatingHabits')
  assert.equal(validateAnswer(habits, habits.options.filter(option => !option.exclusive).map(option => option.value)), true)
})

test('26道题的进度与确认状态绑定，最后一题确认前不到100%', () => {
  let session = flow.createSession(config, { answers: {}, confirmed: [], currentQuestionId: questions[0].id, deferredStages: ['needs'] })
  for (let index = 0; index < questions.length; index++) {
    const question = questions[index]
    assert.equal(session.currentQuestionId, question.id)
    assert.equal(getQuestionView(config, session).progress, Number((index / questions.length * 100).toFixed(2)))
    session = flow.updateCurrentAnswer(config, session, question.type === 'multiple' ? [question.options[0].value] : question.options[0].value)
    assert.equal(flow.isStageComplete(config, session, 'lifestyle'), false)
    const result = flow.confirmCurrentAnswer(config, session)
    assert.equal(result.error, '')
    session = result.session
  }
  assert.equal(getQuestionView(config, session).progress, 100)
  assert.equal(flow.isStageComplete(config, session, 'lifestyle'), true)
  assert.deepEqual(session.deferredStages, [])
})

test('阶段暂无题目时展示生活习惯已完成，并允许返回生活习惯修改', () => {
  const empty = { ...config, questions: config.questions.filter(question => question.stageId !== 'other') }
  const session = { answers: {}, confirmed: questions.map(question => question.id) }
  const view = getStageView(empty, session, 2, 1)
  assert.equal(view.ready, false)
  assert.equal(view.completionTitle, '生活习惯已完成')
  assert.equal(view.reviewStageId, 'lifestyle')
  assert.equal(view.reviewLabel, '修改生活习惯')
  assert.match(view.pendingDescription, /健康目标.*待补充/)
  assert.equal(getStageView(config, session, 1, 0).ready, true)
})

test('恢复包含互斥冲突的草稿时清理答案，并撤销该题完成标记', () => {
  const session = flow.createSession(config, { answers: { medicalConditions: ['none', 'kidney'] }, confirmed: ['medicalConditions'], currentQuestionId: 'medicalConditions' })
  assert.deepEqual(session.answers.medicalConditions, ['none'])
  assert.equal(session.confirmed.includes('medicalConditions'), false)
})
