const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const { products } = require('../../data/products.js')
const { syncCartProductDetails } = require('../../utils/cart-catalog.js')

function loadPage(name, app) {
  let page
  const filename = path.resolve(__dirname, '../../pages', name, 'index.js')
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require: createRequire(filename), getApp: () => app, Page(value) { page = value }, wx: { showToast() {} }
  }, { filename })
  page.setData = (value, callback) => { Object.assign(page.data, value); if (callback) callback() }
  return page
}

test('商品页面展示全部九款三项标签，体质、作用和完整副名均可筛选', () => {
  const page = loadPage('product', { globalData: { cart: [] } })
  page.onLoad()
  assert.equal(page.data.sections[0].items.length, 9)
  for (const item of page.data.sections[0].items) assert.deepEqual(item.tags.map(tag => tag.id), ['constitution', 'benefit', 'flavor'])
  for (const [keyword, id] of [['气虚质', 'yellow'], ['清润滋养', 'deep-blue'], ['薏米赤豆陈皮谷物调', 'blue']]) {
    page.onSearch({ detail: { value: keyword } })
    assert.equal(page.data.sections[0].items.length, 1)
    assert.equal(page.data.sections[0].items[0].id, id)
  }
  page.onSearch({ detail: { value: '海盐舒缓' } })
  assert.equal(page.data.sections.length, 0)
})

test('购物车修改数量后仍采用当前标签，保留金额和选择状态，派生标签不写入缓存', () => {
  const app = {
    globalData: { cart: syncCartProductDetails([{ id: 'blue', name: '旧名称', subtitle: '旧口味', price: 39, qty: 2, checked: true }], products) },
    saveCart(cart) { this.globalData.cart = syncCartProductDetails(cart, products) }
  }
  const page = loadPage('cart', app)
  page.onShow()
  assert.equal(page.data.cart[0].tags[2].value, '薏米赤豆陈皮谷物调')
  assert.equal(page.data.total, '78.00')
  page.changeQty({ currentTarget: { dataset: { id: 'blue', step: 1 } } })
  assert.equal(page.data.cart[0].qty, 3)
  assert.equal(page.data.total, '117.00')
  assert.equal(page.data.cart[0].tags.length, 3)
  assert.equal(app.globalData.cart[0].tags, undefined)
  page.toggleItem({ currentTarget: { dataset: { id: 'blue' } } })
  assert.equal(page.data.total, '0.00')
  assert.equal(page.data.cart[0].checked, false)
  assert.equal(page.data.cart[0].tags[0].value, '痰湿质')
})
