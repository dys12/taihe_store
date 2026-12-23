const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const content = require('../../data/customer-snapshots.js')

test('用户案例保留两张可横滑的独立案例，六项状态和四条搭配完整配置', () => {
  assert.equal(content.cases.length, 2)
  assert.equal(new Set(content.cases.map(item => item.id)).size, 2)
  assert.deepEqual(content.cases.map(item => item.name), ['男士A', '女士A'])
  for (const item of content.cases) {
    assert(item.meta && item.avatar && item.avatarAlt)
    assert.equal(item.symptoms.length, 6)
    assert.equal(item.items.length, 4)
    assert.equal(new Set(item.items.map(product => product.id)).size, 4)
    for (const product of item.items) {
      assert(product.name && product.sub && product.imageAlt)
      assert.equal(product.tags.length, 3)
      assert(product.tags.every(tag => typeof tag === 'string' && tag.length > 0))
      assert(!('pill' in product) && !('cap' in product) && !('qty' in product))
    }
  }
})

test('案例照片、五个图标和背景独立配置，产品文字不依赖整张截图', () => {
  assert.equal(content.planTitle, 'Ta的本草')
  assert.equal(content.icons.length, 5)
  assert.equal(new Set(content.icons.map(icon => icon.id)).size, 5)
  assert.deepEqual(content.headingLines, ['CUSTOMER', 'SNAPSHOTS'])
  assert(content.subtitle && content.hint)
  const images = [content.backgroundImage, ...content.icons.map(icon => icon.image),
    ...content.cases.flatMap(item => [item.avatar, ...item.items.map(product => product.image)])]
  assert(images.every(image => image.startsWith('/images/customer-snapshots/')))
  assert(content.icons.every(icon => icon.alt))
  assert.equal(new Set(content.cases.flatMap(item => item.items.map(product => product.image))).size, 8)
  assert.deepEqual(JSON.parse(JSON.stringify(content)), content)
})

test('每张独立照片均可读取，新增素材保持在小程序主包预算内', () => {
  const images = new Set([content.backgroundImage, ...content.icons.map(icon => icon.image),
    ...content.cases.flatMap(item => [item.avatar, ...item.items.map(product => product.image)])])
  assert.equal(images.size, 15)
  let bytes = 0
  for (const image of images) {
    const data = fs.readFileSync(path.resolve(__dirname, '../..', '.' + image))
    assert.equal(data[0], 0xff)
    assert.equal(data[1], 0xd8)
    bytes += data.length
  }
  assert(bytes < 200 * 1024)
})

test('首页使用独立案例数据，原有页面初始化与定制问卷入口有效', () => {
  const filename = path.resolve(__dirname, '../../pages/index/index.js')
  let page
  const destinations = []
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require: createRequire(filename), Page(value) { page = value },
    getApp: () => ({ globalData: { statusBarHeight: 20, navBarHeight: 44, firstScreenHeight: 560 } }),
    wx: { navigateTo(value) { destinations.push(value.url) } }
  }, { filename })
  page.setData = value => Object.assign(page.data, value)
  page.onLoad()
  assert.equal(page.data.snapshotContent, content)
  assert.equal(page.data.navHeight, 64)
  assert.equal(page.data.firstScreenHeight, 560)
  page.onAssess()
  assert.deepEqual(destinations, ['/pages/assess/index'])
})
