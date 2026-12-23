const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const root = path.resolve(__dirname, '../..')

// 模拟小程序的 JS 模块加载边界，不借用 Node 的 JSON require 能力。
function loadMiniProgramEntry(entry) {
  const modules = new Map()
  const registrations = []
  const register = value => registrations.push(value)

  function load(filename) {
    if (!filename.endsWith('.js')) filename += '.js'
    assert(filename.startsWith(root + path.sep), '模块必须位于小程序目录内')
    assert(fs.existsSync(filename), '小程序 JS 模块不存在：' + path.relative(root, filename))
    if (modules.has(filename)) return modules.get(filename).exports
    const module = { exports: {} }
    modules.set(filename, module)
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
      module, exports: module.exports,
      require(request) {
        assert(request.startsWith('.'), '只加载项目内的相对 JS 模块')
        return load(path.resolve(path.dirname(filename), request))
      },
      App: register, Page: register, Component: register,
      getApp: () => ({ globalData: {} })
    }, { filename })
    return module.exports
  }

  load(path.join(root, entry))
  return registrations
}

for (const entry of [
  'app.js',
  'pages/index/index.js',
  'pages/assess/index.js',
  'pages/assess/question.js',
  'components/assessment-stages/index.js',
  'components/assessment-progress/index.js',
  'components/assessment-question/index.js'
]) {
  test('小程序仅加载 JS 模块时可完成注册：' + entry, () => {
    assert.equal(loadMiniProgramEntry(entry).length, 1)
  })
}
