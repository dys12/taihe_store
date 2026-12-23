const test = require('node:test')
const assert = require('node:assert/strict')
const config = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')
const { getQuestionView } = require('../../utils/assessment-view.js')

test('四个阶段依次为基本信息、生活习惯、健康目标、生成问卷', () => {
  assert.deepEqual(config.stages.map(stage => stage.title), ['基本信息', '生活习惯', '健康目标', '生成问卷'])
  assert.deepEqual(config.stages.map(stage => stage.id), ['basic', 'lifestyle', 'other', 'generation'])
  assert.deepEqual(config.stages.map(stage => config.questions.filter(q => q.stageId === stage.id).length), [5, 26, 4, 1])
  assert.equal(config.questions.some(q => q.id === 'healthGoals' || q.stageId === 'needs'), false)
  assert.equal(config.needsFollowups, undefined)
  assert.equal(flow.getNextStage(config, 'basic').id, 'lifestyle')
  assert.equal(flow.getNextStage(config, 'other').id, 'generation')
})

test('原最后一页独立为生成问卷，上一题返回了解渠道', () => {
  const session = flow.createSession(config, { currentQuestionId: 'packageName' })
  const view = getQuestionView(config, session)
  assert.equal(view.question.stageId, 'generation')
  assert.equal(view.questionCount, 1)
  assert.equal(view.isFinalQuestion, true)
  assert.equal(view.confirmLabel, '生成问卷')
  assert.equal(flow.previousQuestion(config, session).currentQuestionId, 'discoveryChannel')
})

test('旧草稿自动去除删除题答案和暂缓标记，保留其他题与已填写姓名', () => {
  const session = flow.createSession(config, {
    answers: { gender: 'male', healthGoals: ['sleep'], smoking: 'no', packageName: '小草' },
    confirmed: ['gender', 'healthGoals', 'smoking'], currentQuestionId: 'packageName', deferredStages: ['needs']
  })
  assert.equal(session.answers.healthGoals, undefined)
  assert.deepEqual(session.confirmed, ['gender', 'smoking'])
  assert.deepEqual(session.deferredStages, [])
  assert.equal(session.answers.packageName, '小草')
  assert.equal(session.currentQuestionId, 'packageName')
  assert.equal(getQuestionView(config, session).question.stageId, 'generation')
  assert.equal(getQuestionView(config, session).overallProgress, 5.71)
})

test('删除需求题后女性共36题、男性共35题，唯一题目与整体顺序匹配阶段', () => {
  assert.equal(flow.getVisibleQuestions(config, { gender: 'female' }).length, 36)
  assert.equal(flow.getVisibleQuestions(config, { gender: 'male' }).length, 35)
  assert.equal(new Set(config.questions.map(q => q.id)).size, 36)
  const ordered = config.stages.flatMap(stage => config.questions.filter(q => q.stageId === stage.id))
  assert.deepEqual(ordered.map(q => q.id), config.questions.map(q => q.id))
})
