const TAG_FIELDS = [
  { id: 'constitution', label: '适合体质', field: 'constitution' },
  { id: 'benefit', label: '作用', field: 'benefit' },
  { id: 'flavor', label: '口味', field: 'subtitle' }
]

function getProductTags(product) {
  return TAG_FIELDS.filter(tag => typeof product[tag.field] === 'string' && product[tag.field].trim())
    .map(tag => ({ id: tag.id, label: tag.label, value: product[tag.field] }))
}

function toProductView(product) {
  return { ...product, tags: getProductTags(product) }
}

function matchesProductSearch(product, keyword) {
  const term = String(keyword || '').trim().toLowerCase()
  const text = [product.name, ...getProductTags(product).map(tag => tag.value)].join(' ').toLowerCase()
  return text.includes(term)
}

module.exports = { getProductTags, toProductView, matchesProductSearch }
