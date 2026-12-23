const app = getApp()
const { products, categories, tabs } = require('../../data/products.js')
const { toProductView, matchesProductSearch } = require('../../utils/product-presentation.js')

Page({
  data: { products, categories, tabs, activeTab: 'custom', activeCategory: 'herbs', keyword: '', sections: [], scrollTarget: '', cartCount: 0 },
  onLoad() { this.buildSections() },
  onShow() { this.refresh() },
  refresh() { const cart = app.globalData.cart || []; this.setData({ cartCount: cart.reduce((n, i) => n + i.qty, 0) }) },
  buildSections() {
    const { keyword } = this.data
    const source = products.filter(product => matchesProductSearch(product, keyword)).map(toProductView)
    const sections = categories.map(category => ({ ...category, items: source.filter(p => p.category === category.id) })).filter(section => section.items.length)
    this.setData({ sections })
  },
  selectTab(e) {
    const id = e.currentTarget.dataset.id
    if (id !== 'custom') {
      wx.showToast({ title: '该页面开发中', icon: 'none' })
      return
    }
    this.setData({ activeTab: 'custom' })
  },
  selectCategory(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ activeCategory: id, scrollTarget: `section-${id}` })
  },
  onSearch(e) { this.setData({ keyword: (e.detail.value || '').trim() }, () => this.buildSections()) },
  addToCart(e) { const product = products.find(p => p.id === e.currentTarget.dataset.id); if (!product) return; const cart = (app.globalData.cart || []).map(i => ({ ...i })); const found = cart.find(i => i.id === product.id); if (found) found.qty += 1; else cart.push({ ...product, qty: 1, checked: true }); app.saveCart(cart); this.setData({ cartCount: cart.reduce((n, i) => n + i.qty, 0) }); wx.showToast({ title: '已加入购物车', icon: 'success' }) },
  goCart() { wx.switchTab({ url: '/pages/cart/index' }) }
})
