const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const { products } = require('../../data/products.js')
const { syncCartProductDetails } = require('../../utils/cart-catalog.js')

test('刷新购物车缓存元数据并清除旧标签，保留数量、勾选状态和价格且不修改原数组', () => {
  const cart = [{ id: 'green', name: '旧名称', qty: 3, checked: false, price: 39, image: '/green.jpg', effects: ['旧功效'], color: '旧色名', tag: '热卖', tags: ['旧标签'], subtitle: '旧口味' }]
  const catalog = [{ id: 'green', name: '清和·五谷饮', constitution: '平和质', benefit: '日常均衡', subtitle: '五谷果香调', price: 49 }]
  const result = syncCartProductDetails(cart, catalog)
  assert.deepEqual(result, [{ id: 'green', name: '清和·五谷饮', qty: 3, checked: false, price: 39, image: '/green.jpg', constitution: '平和质', benefit: '日常均衡', subtitle: '五谷果香调' }])
  assert.equal(cart[0].name, '旧名称')
  assert.notEqual(result[0], cart[0])
  assert.equal(catalog[0].price, 49)
})

test('未知商品保留原名称，空缓存或异常缓存安全返回空数组', () => {
  assert.deepEqual(syncCartProductDetails([{ id: 'old', name: '历史商品', qty: 1 }], []), [{ id: 'old', name: '历史商品', qty: 1 }])
  for (const cart of [undefined, null, {}, 'invalid', []]) assert.deepEqual(syncCartProductDetails(cart, []), [])
})

test('启动时恢复旧购物车即显示包装名称，后续保存也不会写回旧名称', () => {
  const filename = path.resolve(__dirname, '../../app.js')
  const stored = new Map([['tea-cart', [{ id: 'green', name: '旧名称', qty: 3, checked: false, price: 39, effects: ['旧功效'], color: '旧色名', subtitle: '旧口味' }]]])
  const labels = []
  const redBadges = []
  const clearedBadges = []
  let app
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    require: createRequire(filename),
    App(value) { app = value },
    wx: {
      getStorageSync: key => stored.get(key),
      setStorageSync: (key, value) => stored.set(key, value),
      getWindowInfo: () => ({ statusBarHeight: 20, windowWidth: 375, windowHeight: 700 }),
      getMenuButtonBoundingClientRect: () => ({ top: 24, left: 280, height: 32 }),
      setTabBarBadge: value => redBadges.push(value),
      setTabBarItem: value => labels.push(value),
      removeTabBarBadge: value => clearedBadges.push(value.index)
    }
  }, { filename })
  app.onLaunch()
  assert.equal(app.globalData.cart[0].name, products.find(p => p.id === 'green').name)
  assert.equal(app.globalData.cart[0].constitution, products.find(p => p.id === 'green').constitution)
  assert.equal(app.globalData.cart[0].subtitle, products.find(p => p.id === 'green').subtitle)
  assert.equal(app.globalData.cart[0].effects, undefined)
  assert.equal(app.globalData.cart[0].color, undefined)
  assert.equal(app.globalData.cart[0].qty, 3)
  assert.equal(app.globalData.cart[0].checked, false)
  assert.equal(labels.at(-1).text, '购物车·3')
  assert.equal(labels.at(-1).index, 3)
  assert.deepEqual(redBadges, [])
  assert.deepEqual(clearedBadges, [3])
  app.saveCart([{ ...app.globalData.cart[0], name: '旧名称', qty: 4 }])
  assert.equal(stored.get('tea-cart')[0].name, products.find(p => p.id === 'green').name)
  assert.equal(stored.get('tea-cart')[0].qty, 4)
  assert.equal(stored.get('tea-cart')[0].checked, false)
  assert.equal(labels.at(-1).text, '购物车·4')
  app.saveCart([{ ...app.globalData.cart[0], qty: 100 }])
  assert.equal(labels.at(-1).text, '购物车·99+')
  app.saveCart([])
  assert.equal(labels.at(-1).text, '购物车')
  assert.deepEqual(redBadges, [])
})
