const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')

function loadPage(relativePath) {
  const filename = path.resolve(__dirname, '../..', relativePath)
  const destinations = []
  const messages = []
  let page
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require: createRequire(filename),
    getApp: () => ({ globalData: {} }),
    Page(value) { page = value },
    wx: {
      navigateTo(options) { destinations.push(options.url) },
      showToast(options) { messages.push(options.title) }
    }
  }, { filename })
  return { page, destinations, messages }
}

test('报告页开始AI定制与首页进入同一份新问卷，不再提示待开发', () => {
  const home = loadPage('pages/index/index.js')
  const report = loadPage('pages/report/index.js')
  home.page.onAssess()
  report.page.onStart()
  assert.deepEqual(report.destinations, home.destinations)
  assert.deepEqual(report.destinations, ['/pages/assess/index'])
  assert.deepEqual(report.messages, [])
})
