/** 同步商品描述，保留购物车自身的数量、勾选及价格信息。 */
function syncCartProductDetails(cart, products) {
  if (!Array.isArray(cart)) return []
  const catalog = new Map(products.map(product => [product.id, product]))
  return cart.map(item => {
    const updated = { ...item }
    const product = catalog.get(item.id)
    if (!product) return updated
    for (const field of ['name', 'constitution', 'benefit', 'subtitle']) updated[field] = product[field]
    for (const field of ['effects', 'color', 'tag', 'tags']) delete updated[field]
    return updated
  })
}

module.exports = { syncCartProductDetails }
