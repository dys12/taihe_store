const test = require('node:test')
const assert = require('node:assert/strict')
const { getProductTags, toProductView, matchesProductSearch } = require('../../utils/product-presentation.js')
const product = {
  id: 'sample', name: '清和·五谷饮', constitution: '平和质', benefit: '日常均衡', subtitle: '五谷果香调',
  color: '旧色名', effects: ['旧功效']
}

test('标签固定按适合体质、作用、口味排列，不使用旧功效或色名', () => {
  assert.deepEqual(getProductTags(product), [
    { id: 'constitution', label: '适合体质', value: '平和质' },
    { id: 'benefit', label: '作用', value: '日常均衡' },
    { id: 'flavor', label: '口味', value: '五谷果香调' }
  ])
})

test('缺失字段不生成虚构标签，展示转换不修改产品或缓存', () => {
  assert.deepEqual(getProductTags({ subtitle: '淡甜谷香' }), [{ id: 'flavor', label: '口味', value: '淡甜谷香' }])
  assert.deepEqual(getProductTags({}), [])
  const view = toProductView({ ...product, qty: 3, checked: false, tags: ['过期标签'] })
  assert.equal(view.tags.length, 3)
  assert.equal(view.qty, 3)
  assert.equal(view.checked, false)
  view.tags[0].value = '仅修改视图'
  assert.equal(product.constitution, '平和质')
  assert.equal(product.tags, undefined)
})

test('搜索覆盖产品名、体质、作用和完整副名，旧标签不再参与检索', () => {
  for (const keyword of ['清和', '平和质', '日常均衡', '五谷果香', '  平和质  ', '']) {
    assert.equal(matchesProductSearch(product, keyword), true, keyword)
  }
  for (const keyword of ['旧功效', '旧色名', '不存在']) assert.equal(matchesProductSearch(product, keyword), false)
})
