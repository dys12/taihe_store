const test = require('node:test')
const assert = require('node:assert/strict')
const other = require('../../data/assessment-other.js')
const generation = require('../../data/assessment-generation.js')
const base = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')
const { validateAnswer, toggleMultipleSelection } = require('../../utils/assessment-answers.js')
const { getQuestionView } = require('../../utils/assessment-view.js')
const { buildAssessmentSubmission } = require('../../utils/assessment-submission.js')
const { submitAssessment, loadSubmission } = require('../../services/assessment-submission.js')
const config = base

function completeSession(gender = 'female') {
  const answers = { gender }
  config.questions.forEach(question => {
    if (question.id === 'gender') return
    answers[question.id] = question.type === 'text' ? '小草' : question.type === 'number' ? '65'
      : question.type === 'multiple' ? [question.options[0].value] : question.options[0].value
  })
  return flow.createSession(config, { answers, confirmed: config.questions.map(q => q.id), currentQuestionId: 'packageName', deferredStages: ['needs'] })
}

test('健康目标保留4题，包装姓名独立为生成问卷，品牌均使用十六本草', () => {
  assert.deepEqual(other.map(q => q.type), ['choice', 'multiple', 'multiple', 'choice'])
  assert.deepEqual(other.map(q => q.options.length), [4, 6, 7, 10])
  assert(other.every(q => q.stageId === 'other'))
  assert.equal(new Set(config.questions.map(q => q.id)).size, config.questions.length)
  assert.match(other[3].title, /十六本草/)
  assert.equal(generation[0].packaging.brandTitle, '十六本草')
  assert.equal(generation[0].stageId, 'generation')
})

test('营养师服务的以上都需要与具体服务互斥，其他可以同时选择', () => {
  const question = other[2]
  assert.deepEqual(toggleMultipleSelection(question, ['reminders', 'other'], 'all').value, ['all'])
  assert.deepEqual(toggleMultipleSelection(question, ['all'], 'consultation').value, ['consultation'])
  assert.equal(validateAnswer(question, ['consultation', 'other']), true)
  assert.equal(validateAnswer(question, ['all', 'other']), false)
  assert.equal(validateAnswer(other[1], []), false)
  assert.equal(validateAnswer(other[1], other[1].options.map(q => q.value)), true)
})

test('包装姓名拒绝空白、控制字符及超过配置长度的输入，支持中文和英文姓名', () => {
  const question = generation[0]
  for (const value of ['', '  ', '\n', '小\n草', 'a'.repeat(question.maxLength + 1), null, ['小草']]) {
    assert.equal(validateAnswer(question, value), false, String(value))
  }
  for (const value of ['小草', 'Amy Lee', '  小草  ']) assert.equal(validateAnswer(question, value), true)
})

test('总体百分比随可见题目及完成标记计算，最后姓名确认前不能达到100%', () => {
  for (const gender of ['male', 'female']) {
    let session = completeSession(gender)
    assert.equal(getQuestionView(config, session).overallProgress, 100)
    session = flow.updateCurrentAnswer(config, session, '新名字')
    const view = getQuestionView(config, session)
    const total = flow.getVisibleQuestions(config, session.answers).length
    assert.equal(view.overallProgress, Number(((total - 1) / total * 100).toFixed(2)))
    assert.equal(view.progressText, Math.round(view.overallProgress) + '%')
    assert.equal(view.isFinalQuestion, true)
    assert.equal(view.answerValid, true)
    assert.equal(view.progress, 0)
  }
})

test('提交快照仅含有效可见答案、题目ID和暂缓标记，不修改原始草稿', () => {
  const session = completeSession('male')
  session.answers.packageName = '  小草  '
  const payload = buildAssessmentSubmission(config, session)
  assert.equal(payload.answers.packageName, '小草')
  assert.equal(payload.answers.physiologicalStatus, undefined)
  assert.equal(payload.questionIds.length, 35)
  assert.deepEqual(payload.deferredStages, [])
  payload.answers.brandPriorities.push('packaging')
  assert.equal(session.answers.brandPriorities.length, 1)
  assert.equal(session.answers.packageName, '  小草  ')
})

test('漏答、非法答案或未确认的题目不能提交，并返回第一道待完成题ID', () => {
  const session = completeSession()
  session.confirmed = session.confirmed.filter(id => id !== 'weight')
  assert.throws(() => buildAssessmentSubmission(config, session), error => error.questionId === 'weight')
  session.confirmed.push('weight')
  session.answers.packageName = ' '
  assert.throws(() => buildAssessmentSubmission(config, session), error => error.questionId === 'packageName')
})

test('本地提交保存可恢复的独立快照，不宣称后台成功；写入失败会抛错', async () => {
  const values = new Map()
  const storage = { setStorageSync: (key, value) => values.set(key, value), getStorageSync: key => values.get(key) }
  const payload = buildAssessmentSubmission(config, completeSession())
  const result = await submitAssessment(payload, storage, () => new Date('2026-10-28T00:00:00Z'))
  assert.equal(result.status, 'saved-local')
  assert.equal(result.savedAt, '2026-10-28T00:00:00.000Z')
  assert.equal(loadSubmission(storage).payload.answers.packageName, '小草')
  assert.equal(loadSubmission({ getStorageSync() { throw new Error('unavailable') } }), null)
  await assert.rejects(submitAssessment(payload, { setStorageSync() { throw new Error('full') } }), /full/)
})
