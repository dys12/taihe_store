const assert = require('node:assert/strict')
const test = require('node:test')
const config = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')
const { getQuestionView } = require('../../utils/assessment-view.js')
const { loadDraft, saveDraft } = require('../../services/assessment-storage.js')

function answer(session, value) {
  const result = flow.confirmCurrentAnswer(config, flow.updateCurrentAnswer(config, session, value))
  assert.equal(result.error, '')
  return result.session
}

test('女性第二题为生理状态，身高紧跟体重，进度以五题为分母', () => {
  let session = flow.createSession(config)
  assert.equal(getQuestionView(config, session).progress, 0)
  session = answer(session, 'female')
  assert.equal(session.currentQuestionId, 'physiologicalStatus')
  assert.equal(getQuestionView(config, session).progress, 20)
  session = answer(session, 'none')
  assert.equal(session.currentQuestionId, 'age')
  session = answer(session, '25-29')
  session = answer(session, '55.5')
  assert.equal(session.currentQuestionId, 'height')
  assert.equal(getQuestionView(config, session).progress, 80)
  assert.equal(flow.isStageComplete(config, session, 'basic'), false)
  session = flow.updateCurrentAnswer(config, session, '165')
  assert.equal(getQuestionView(config, session).progress, 80)
  session = flow.confirmCurrentAnswer(config, session).session
  assert.equal(getQuestionView(config, session).progress, 100)
  assert.equal(flow.isStageComplete(config, session, 'basic'), true)
  assert.equal(flow.getNextStage(config, 'basic').id, 'lifestyle')
})

test('男性跳过生理状态题，进度以四题为分母', () => {
  let session = answer(flow.createSession(config), 'male')
  assert.equal(session.currentQuestionId, 'age')
  assert.equal(getQuestionView(config, session).questionCount, 4)
  assert.equal(getQuestionView(config, session).progress, 25)
  session = answer(session, '30-39')
  session = answer(session, '70')
  assert.equal(session.currentQuestionId, 'height')
  assert.equal(getQuestionView(config, session).progress, 75)
  session = answer(session, '175')
  assert.equal(getQuestionView(config, session).progress, 100)
})

test('返回保留进度；修改性别后清除隐藏答案和完成标记', () => {
  let session = answer(flow.createSession(config), 'female')
  session = answer(session, 'pregnant')
  session = flow.previousQuestion(config, flow.previousQuestion(config, session))
  assert.equal(session.currentQuestionId, 'gender')
  assert.equal(getQuestionView(config, session).progress, 40)
  session = answer(session, 'male')
  assert.equal(session.currentQuestionId, 'age')
  assert.equal(session.answers.physiologicalStatus, undefined)
  assert.equal(session.confirmed.includes('physiologicalStatus'), false)
  assert.equal(getQuestionView(config, session).progress, 25)
  session = flow.previousQuestion(config, session)
  session = answer(session, 'female')
  assert.equal(session.currentQuestionId, 'physiologicalStatus')
  assert.equal(getQuestionView(config, session).progress, 20)
})

test('数字输入须通过校验并确认，重新修改后撤销完成标记', () => {
  let session = answer(answer(flow.createSession(config), 'male'), '30-39')
  for (const value of ['', '0', '-1', 'abc', 'Infinity', '1.2.3', '100000']) {
    const result = flow.confirmCurrentAnswer(config, flow.updateCurrentAnswer(config, session, value))
    assert.equal(result.error, '请输入有效体重', value)
    assert.equal(getQuestionView(config, result.session).progress, 50)
    assert.equal(result.session.currentQuestionId, 'weight')
  }
  session = flow.previousQuestion(config, answer(session, '70'))
  assert.equal(getQuestionView(config, session).progress, 75)
  session = flow.updateCurrentAnswer(config, session, '72')
  assert.equal(getQuestionView(config, session).progress, 50)
  const height = config.questions.find(question => question.id === 'height')
  assert.equal(flow.validateAnswer(height, '0'), false)
  assert.equal(flow.validateAnswer(height, '175.5'), true)
})

test('增加配置题目后，流程及进度自动适配', () => {
  const changed = { ...config, questions: [...config.questions] }
  changed.questions.splice(3, 0, { id: 'extra', stageId: 'basic', type: 'choice', options: [{ value: 'yes', label: '是' }], errorMessage: '请选择' })
  let session = flow.createSession(changed)
  session = flow.confirmCurrentAnswer(changed, flow.updateCurrentAnswer(changed, session, 'male')).session
  session = flow.confirmCurrentAnswer(changed, flow.updateCurrentAnswer(changed, session, '30-39')).session
  assert.equal(session.currentQuestionId, 'extra')
  assert.equal(getQuestionView(changed, session).progress, 40)
})

test('恢复草稿时过滤失效答案、隐藏题目与重复完成标记', () => {
  const session = flow.createSession(config, { answers: { gender: 'male', physiologicalStatus: 'pregnant', age: 'invalid' }, confirmed: ['gender', 'gender', 'age', 'physiologicalStatus'], currentQuestionId: 'removed' })
  assert.equal(session.currentQuestionId, 'gender')
  assert.deepEqual(session.confirmed, ['gender'])
  assert.equal(session.answers.physiologicalStatus, undefined)
})

test('草稿支持恢复，旧版本和存储异常安全回退', () => {
  let stored
  const storage = { getStorageSync: () => stored, setStorageSync: (key, value) => { stored = value } }
  const session = answer(flow.createSession(config), 'female')
  assert.equal(saveDraft(storage, session), true)
  assert.deepEqual(loadDraft(storage), session)
  stored.version = 0
  assert.equal(loadDraft(storage), null)
  const unavailable = { getStorageSync() { throw Error('unavailable') }, setStorageSync() { throw Error('full') } }
  assert.equal(loadDraft(unavailable), null)
  assert.equal(saveDraft(unavailable, session), false)
})

test('配置后续阶段后，当前阶段仍先完成并经过阶段缓冲，不会直接串题', () => {
  const changed = { ...config, questions: [...config.questions.filter(question => question.stageId === 'basic'), { id: 'goal', stageId: 'lifestyle', type: 'choice', options: [{ value: 'sleep', label: '睡眠' }] }] }
  let session = flow.createSession(changed)
  for (const value of ['male', '30-39', '70', '175']) {
    session = flow.confirmCurrentAnswer(changed, flow.updateCurrentAnswer(changed, session, value)).session
  }
  assert.equal(session.currentQuestionId, 'height')
  assert.equal(getQuestionView(changed, session).progress, 100)
  assert.equal(flow.isStageComplete(changed, session, 'basic'), true)
  session.currentQuestionId = 'goal'
  assert.equal(flow.previousQuestion(changed, session).currentQuestionId, 'height')
  assert.equal(flow.getNextStage(changed, 'missing'), null)
})
