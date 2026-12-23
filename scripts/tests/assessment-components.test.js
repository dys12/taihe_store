const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const { createRequire } = require('node:module')

function loadComponent(name, properties) {
  let config
  const events = []
  const filename = path.resolve(__dirname, '../../components', name, 'index.js')
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), { require: createRequire(filename), Component(value) { config = value } })
  return { instance: { ...config.methods, properties, triggerEvent: (name, detail) => events.push({ name, detail }) }, events }
}

test('题目组件传递题目标识，避免切题后的过期事件写入其他答案', () => {
  const { instance, events } = loadComponent('assessment-question', { question: { id: 'height' } })
  instance.onInput({ detail: { value: '175' } })
  instance.onConfirm()
  assert.equal(events[0].name, 'inputchange')
  assert.equal(events[0].detail.questionId, 'height')
  assert.equal(events[0].detail.value, '175')
  assert.equal(events[1].name, 'confirm')
  assert.equal(events[1].detail.questionId, 'height')
})

test('选择组件和进度组件仅发送事件，不耦合业务跳转', () => {
  const choice = loadComponent('assessment-question', { question: { id: 'gender' } })
  choice.instance.onSelect({ currentTarget: { dataset: { value: 'female' } } })
  assert.equal(choice.events[0].detail.value, 'female')
  const progress = loadComponent('assessment-progress', {})
  progress.instance.onPrevious()
  assert.equal(progress.events[0].name, 'previous')
})
