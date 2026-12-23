const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const config = require('../../data/assessment.js')
const flow = require('../../utils/assessment-flow.js')

function loadPage(name, saved, submissionService) {
  const filename = path.resolve(__dirname, '../../pages/assess', name + '.js')
  const effects = [], timers = new Map(), values = new Map()
  let stored = saved, page, timerId = 0
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require(moduleId) {
      if (moduleId === '../../services/assessment-submission.js' && submissionService) return submissionService
      return createRequire(filename)(moduleId)
    },
    Page(value) { page = value },
    setTimeout(callback, delay) { timers.set(++timerId, { callback, delay }); return timerId },
    clearTimeout(id) { timers.delete(id) },
    wx: {
      getStorageSync: key => key === 'assessment-draft-v1' ? stored : values.get(key),
      setStorageSync(key, value) { if (key === 'assessment-draft-v1') stored = value; else values.set(key, value) },
      setNavigationBarTitle(options) { effects.push({ type: 'title', ...options }) },
      showToast(options) { effects.push({ type: 'toast', ...options }) },
      redirectTo(options) { effects.push({ type: 'redirect', ...options }) }
    }
  }, { filename })
  page.setData = changes => Object.assign(page.data, changes)
  function tick(delay) {
    Array.from(timers).sort((a, b) => a[1].delay - b[1].delay).forEach(([id, timer]) => {
      if (timer.delay <= delay && timers.has(id)) { timers.delete(id); timer.callback() }
    })
  }
  return { page, effects, tick, getStored: () => stored, getSubmission: () => values.get('assessment-submission-v1') }
}

const choose = (page, value) => page.onChoice({ detail: { questionId: page.data.question.id, value } })
const input = (page, value) => page.onInputChange({ detail: { questionId: page.data.question.id, value } })
const confirm = page => page.onConfirm({ detail: { questionId: page.data.question.id } })

function defaultAnswer(question) {
  if (question.type === 'number') return question.id === 'height' ? '175' : '70'
  if (question.type === 'text') return '小草'
  const option = question.options.find(option => option.exclusive) || question.options[0]
  return question.type === 'multiple' ? [option.value] : option.value
}

function draftBeforeStage(stageId) {
  const answers = { gender: 'male' }
  for (const question of flow.getVisibleQuestions(config, answers)) {
    if (question.stageId === stageId) break
    if (question.id !== 'gender') answers[question.id] = defaultAnswer(question)
  }
  return { version: 1, session: flow.createSession(config, {
    answers, confirmed: Object.keys(answers), currentQuestionId: config.questions.find(q => q.stageId === stageId).id
  }) }
}

async function completeHealthGoals(page) {
  choose(page, 'month')
  choose(page, 'quality')
  choose(page, 'convenience')
  await confirm(page)
  choose(page, 'all')
  await confirm(page)
  choose(page, 'friend')
}

test('女性基本信息保留5题，完成后直接进入生活习惯缓冲且只跳转一次', () => {
  const { page, effects } = loadPage('question')
  page.onLoad()
  assert.equal(page.data.progress, 0)
  assert.equal(effects[0].title, '十六本草')
  choose(page, 'female')
  assert.equal(page.data.question.id, 'physiologicalStatus')
  assert.equal(page.data.progress, 20)
  choose(page, 'none')
  choose(page, '25-29')
  input(page, '55.5')
  assert.equal(page.data.progress, 60)
  confirm(page)
  assert.equal(page.data.question.id, 'height')
  assert.equal(page.data.progress, 80)
  confirm(page)
  assert.equal(effects.at(-1).title, '请输入有效身高')
  input(page, '165')
  confirm(page)
  confirm(page)
  assert.equal(page.data.progress, 100)
  assert.equal(page.data.overallProgress, 13.89)
  assert.equal(effects.filter(effect => effect.type === 'redirect').length, 1)
  assert.equal(effects.at(-1).url, '/pages/assess/index?stage=lifestyle&from=basic')
})

test('男性跳过生理状态，返回改性别后重新计算进度并忽略过期事件', () => {
  const { page } = loadPage('question')
  page.onLoad()
  choose(page, 'male')
  assert.equal(page.data.question.id, 'age')
  assert.equal(page.data.progress, 25)
  page.onPreviousQuestion()
  choose(page, 'female')
  assert.equal(page.data.question.id, 'physiologicalStatus')
  assert.equal(page.data.progress, 20)
  page.onChoice({ detail: { questionId: 'gender', value: 'male' } })
  assert.equal(page.data.question.id, 'physiologicalStatus')
})

test('修改体重撤销完成标记，返回和重新进入页面保留草稿', () => {
  const run = loadPage('question')
  run.page.onLoad()
  choose(run.page, 'male')
  choose(run.page, '30-39')
  input(run.page, '70')
  confirm(run.page)
  run.page.onPreviousQuestion()
  assert.equal(run.page.data.answerValue, '70')
  input(run.page, '72')
  assert.equal(run.page.data.progress, 50)
  confirm(run.page)
  input(run.page, '178')
  const reopened = loadPage('question', run.getStored())
  reopened.page.onLoad()
  assert.equal(reopened.page.data.question.id, 'height')
  assert.equal(reopened.page.data.answerValue, '178')
  assert.equal(reopened.page.data.progress, 75)
})

test('开始定制先显示缓冲页，首屏渲染完成后才计时进入基本信息', () => {
  const run = loadPage('index')
  run.page.onLoad()
  run.page.onShow()
  run.tick(config.transition.duration)
  assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
  run.page.onReady()
  run.tick(config.transition.duration - 1)
  assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
  run.tick(config.transition.duration)
  assert.equal(run.effects.at(-1).url, '/pages/assess/question?stage=basic')
})

test('三个阶段衔接均先滑向下一节点，再进入对应题目，生成问卷为第四节点', () => {
  for (let index = 1; index < config.stages.length; index++) {
    const stage = config.stages[index], previous = config.stages[index - 1]
    const run = loadPage('index', draftBeforeStage(stage.id))
    run.page.onLoad({ stage: stage.id, from: previous.id })
    run.page.onShow()
    assert.equal(run.page.data.activeIndex, index - 1)
    run.tick(config.transition.duration)
    assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
    run.page.onReady()
    run.tick(config.transition.animationDelay)
    assert.equal(run.page.data.activeIndex, index)
    assert.equal(run.page.data.stageTitle, stage.title)
    assert.equal(run.page.data.completionTitle, previous.title + '已完成')
    run.tick(config.transition.duration - 1)
    assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
    run.tick(config.transition.duration)
    assert.equal(run.effects.at(-1).url, '/pages/assess/question?stage=' + stage.id)
  }
})

test('缓冲页隐藏或卸载后取消定时跳转，返回时可以重新进入', () => {
  const run = loadPage('index')
  run.page.onLoad()
  run.page.onShow()
  run.page.onReady()
  run.page.onHide()
  run.tick(config.transition.duration)
  assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
  run.page.onShow()
  run.tick(config.transition.duration)
  assert.equal(run.effects.filter(e => e.type === 'redirect').length, 1)
  run.page.onUnload()
})

test('男女完整新流程无需求题，所有阶段题数及总体进度正确，最后成功保存才100%', async () => {
  for (const gender of ['male', 'female']) {
    let saved, completed = 0
    const total = gender === 'male' ? 35 : 36, seen = []
    for (let stageIndex = 0; stageIndex < config.stages.length; stageIndex++) {
      const stage = config.stages[stageIndex], run = loadPage('question', saved)
      run.page.onLoad({ stage: stage.id })
      const questions = flow.getVisibleQuestions(config, { gender }, stage.id)
      for (const question of questions) {
        assert.equal(run.page.data.question.id, question.id)
        assert.equal(run.page.data.overallProgress, Number((completed / total * 100).toFixed(2)))
        seen.push(question.id)
        const answer = question.id === 'gender' ? gender : defaultAnswer(question)
        if (question.type === 'multiple') {
          answer.forEach(value => choose(run.page, value))
          await confirm(run.page)
        } else if (question.type === 'number' || question.type === 'text') {
          input(run.page, answer)
          assert(run.page.data.overallProgress < 100)
          await confirm(run.page)
        } else choose(run.page, answer)
        completed++
      }
      saved = run.getStored()
      if (stageIndex < config.stages.length - 1) {
        assert.equal(run.effects.at(-1).url, '/pages/assess/index?stage=' + config.stages[stageIndex + 1].id + '&from=' + stage.id)
        assert.equal(run.getSubmission(), undefined)
      } else {
        assert.equal(run.page.data.progressText, '100%')
        assert.equal(run.page.data.submissionResult.status, 'saved-local')
        assert.equal(run.getSubmission().payload.questionIds.length, total)
        assert.equal(run.getSubmission().payload.answers.healthGoals, undefined)
        assert.deepEqual(run.getSubmission().payload.deferredStages, [])
      }
    }
    assert.equal(new Set(seen).size, total)
    assert.equal(seen.includes('healthGoals'), false)
  }
})

test('生活习惯多选限制、互斥、高亮和草稿恢复正确，上一题可返回身高', async () => {
  const run = loadPage('question', draftBeforeStage('lifestyle'))
  run.page.onLoad({ stage: 'lifestyle' })
  run.page.onPreviousQuestion()
  assert.equal(run.page.data.question.id, 'height')
  const eating = loadPage('question', { version: 1, session: { currentQuestionId: 'eatingHabits' } })
  eating.page.onLoad({ stage: 'lifestyle' })
  choose(eating.page, 'breakfast')
  choose(eating.page, 'regularMeals')
  const reopened = loadPage('question', eating.getStored())
  reopened.page.onLoad({ stage: 'lifestyle' })
  assert.equal(reopened.page.data.selectedCount, 2)
  choose(reopened.page, 'none')
  assert.equal(reopened.page.data.selectedCount, 1)
  assert.equal(reopened.page.data.question.options.find(q => q.value === 'breakfast').selected, false)
  await confirm(reopened.page)
  assert.equal(reopened.page.data.question.id, 'seafoodServings')
  assert.equal(reopened.page.data.progress, 3.85)
  const drinks = loadPage('question', { version: 1, session: { currentQuestionId: 'usualDrinks' } })
  drinks.page.onLoad({ stage: 'lifestyle' })
  for (const value of ['water', 'coffee', 'cola', 'milkTea']) choose(drinks.page, value)
  assert.equal(drinks.page.data.selectedCount, 3)
  assert.equal(drinks.effects.at(-1).title, '最多选择3项饮料')
})

test('健康目标4题后经过独立缓冲进入生成问卷，包装名可恢复且返回了解渠道', async () => {
  const run = loadPage('question', draftBeforeStage('other'))
  run.page.onLoad({ stage: 'other' })
  await completeHealthGoals(run.page)
  assert.equal(run.page.data.question.id, 'discoveryChannel')
  assert.equal(run.page.data.progress, 100)
  assert.equal(run.effects.at(-1).url, '/pages/assess/index?stage=generation&from=other')
  const generation = loadPage('question', run.getStored())
  generation.page.onLoad({ stage: 'generation' })
  assert.equal(generation.page.data.question.id, 'packageName')
  assert.equal(generation.page.data.progress, 0)
  assert.equal(generation.page.data.progressText, '97%')
  assert.equal(generation.page.data.confirmLabel, '生成问卷')
  input(generation.page, '  小草  ')
  const reopened = loadPage('question', generation.getStored())
  reopened.page.onLoad({ stage: 'generation' })
  assert.equal(reopened.page.data.answerValue, '  小草  ')
  reopened.page.onPreviousQuestion()
  assert.equal(reopened.page.data.question.id, 'discoveryChannel')
  assert.equal(reopened.getStored().session.answers.packageName, '  小草  ')
})

test('生成问卷拒绝空白姓名，前面漏答时定位第一道未完成题并保留姓名', async () => {
  const run = loadPage('question')
  run.page.onLoad({ stage: 'generation' })
  await confirm(run.page)
  assert.equal(run.effects.at(-1).title, '请输入1–12个字的本草名')
  input(run.page, '小草')
  await confirm(run.page)
  assert.equal(run.page.data.question.id, 'gender')
  assert.equal(run.effects.at(-1).title, '请先完成所有题目')
  assert.equal(run.getStored().session.answers.packageName, '小草')
  assert.equal(run.getSubmission(), undefined)
})

test('生成中防重复和修改，失败保持未完成，可重试并返回修改姓名', async () => {
  let resolve, reject, calls = 0
  const run = loadPage('question', draftBeforeStage('generation'), {
    submitAssessment() { calls++; return new Promise((done, fail) => { resolve = done; reject = fail }) }
  })
  run.page.onLoad({ stage: 'generation' })
  input(run.page, '小草')
  const first = confirm(run.page)
  await confirm(run.page)
  input(run.page, '不应写入')
  run.page.onPreviousQuestion()
  assert.equal(calls, 1)
  assert.equal(run.page.data.answerValue, '小草')
  assert.equal(run.page.data.question.id, 'packageName')
  reject(new Error('storage full'))
  await first
  assert.equal(run.page.data.submitting, false)
  assert.equal(run.page.data.submissionResult, null)
  assert.equal(run.page.data.progressText, '97%')
  assert.equal(run.page.data.notice, config.submission.errorMessage)
  const retry = confirm(run.page)
  resolve({ status: 'saved-local', savedAt: '2026-10-29T00:00:00.000Z' })
  await retry
  assert.equal(run.page.data.progressText, '100%')
  assert.equal(calls, 2)
  await confirm(run.page)
  assert.equal(calls, 2)
  run.page.onReviewSubmission()
  input(run.page, '新名字')
  assert.equal(run.page.data.submissionResult, null)
  assert.equal(run.page.data.progressText, '97%')
})

test('返回修改已完成阶段的早先题目后仍按顺序答题，不提前离开阶段', async () => {
  const run = loadPage('question', draftBeforeStage('generation'))
  run.page.onLoad({ stage: 'generation' })
  run.page.onPreviousQuestion()
  run.page.onPreviousQuestion()
  run.page.onPreviousQuestion()
  choose(run.page, 'convenience')
  await confirm(run.page)
  assert.equal(run.page.data.question.id, 'nutritionistServices')
  assert.equal(run.effects.filter(e => e.type === 'redirect').length, 0)
})

test('旧需求入口转到生活习惯，删除题答案和标记被清理，其他答案保留', () => {
  const saved = { version: 1, session: {
    answers: { gender: 'male', healthGoals: ['sleep'], smoking: 'no', packageName: '小草' },
    confirmed: ['gender', 'healthGoals', 'smoking'], currentQuestionId: 'healthGoals', deferredStages: ['needs']
  } }
  const run = loadPage('question', saved)
  run.page.onLoad({ stage: 'needs' })
  assert.equal(run.page.data.question.id, 'alcoholFrequency')
  assert.equal(run.getStored().session.answers.healthGoals, undefined)
  assert.deepEqual(run.getStored().session.deferredStages, [])
  assert.equal(run.getStored().session.answers.smoking, 'no')
  assert.equal(run.getStored().session.answers.packageName, '小草')
  const buffer = loadPage('index', saved)
  buffer.page.onLoad({ stage: 'needs', from: 'basic' })
  buffer.page.onShow()
  buffer.page.onReady()
  buffer.tick(config.transition.duration)
  assert.equal(buffer.page.data.stageTitle, '生活习惯')
  assert.equal(buffer.effects.at(-1).url, '/pages/assess/question?stage=lifestyle')
})

test('保存请求期间卸载后忽略晚到响应，不更新完成状态', async () => {
  let resolve
  const run = loadPage('question', draftBeforeStage('generation'), {
    submitAssessment() { return new Promise(done => { resolve = done }) }
  })
  run.page.onLoad({ stage: 'generation' })
  input(run.page, '小草')
  const pending = confirm(run.page)
  run.page.onUnload()
  resolve({ status: 'saved-local' })
  await pending
  assert.equal(run.page.data.submissionResult, null)
  assert.equal(run.page.data.progressText, '97%')
})
