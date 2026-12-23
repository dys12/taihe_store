const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const content = require('../../data/home-renewal.js')

test('焕新区域的五个图文项与包装插画可独立替换，标题和说明保持原生文字配置', () => {
  assert.equal(content.features.length, 5)
  assert.equal(new Set(content.features.map(item => item.id)).size, 5)
  assert.equal(new Set([...content.features.map(item => item.image), content.center.image]).size, 6)
  for (const item of content.features) {
    assert.equal(typeof item.title, 'string')
    assert.equal(typeof item.subtitle, 'string')
    assert(item.image.startsWith('/images/home-renewal/'))
    assert(item.imageAlt)
  }
  assert(content.heading && content.subtitle && content.center.brandTitle && content.center.subtitle)
  assert.equal(content.center.titleLines.length, 2)
  assert.deepEqual(JSON.parse(JSON.stringify(content)), content)
})

test('定位按百分比配置，所有图文和中央包装均在横向画布内，包装不越过画布底部', () => {
  assert(content.canvasHeight > 0)
  for (const item of [...content.features, content.center]) {
    for (const field of ['x', 'y', 'width']) assert(Number.isFinite(item[field]))
    assert(item.x >= 0 && item.x + item.width <= 100)
    assert(item.y >= 0 && item.y < 100)
  }
  assert(content.center.height > 0)
  assert(content.center.artHeight > 0 && content.center.artHeight < content.center.height)
  assert(content.center.y / 100 * content.canvasHeight + content.center.height <= content.canvasHeight)
})

test('首页接入独立配置后，系统尺寸初始化与即刻定制的问卷入口保持有效', () => {
  const filename = path.resolve(__dirname, '../../pages/index/index.js')
  const effects = []
  let page
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require: createRequire(filename), Page(value) { page = value },
    getApp: () => ({ globalData: { statusBarHeight: 20, navBarHeight: 44, firstScreenHeight: 560 } }),
    wx: { navigateTo(value) { effects.push(value) } }
  }, { filename })
  page.setData = value => Object.assign(page.data, value)
  page.onLoad()
  assert.equal(page.data.navHeight, 64)
  assert.equal(page.data.firstScreenHeight, 560)
  assert.equal(page.data.renewalContent, content)
  assert.equal(page.data.quickActions[0].title, '关注公众号')
  page.onAssess()
  assert.equal(effects[0].url, '/pages/assess/index')
})

test('六张照片均存在且不引入整张截图，小程序新增图片体积受控', () => {
  const images = [...content.features.map(item => item.image), content.center.image]
  let bytes = 0
  for (const image of images) {
    const file = path.resolve(__dirname, '../..', '.' + image)
    const data = fs.readFileSync(file)
    assert.equal(data[0], 0xff)
    assert.equal(data[1], 0xd8)
    bytes += data.length
  }
  assert(bytes < 100 * 1024)
})
