const app = getApp()
const { toProductView } = require('../../utils/product-presentation.js')
Page({
  data: { cart: [], allChecked: false, total: '0.00', selectedCount: 0, itemCount: 0 },
  onShow() { this.refresh() },
  refresh() { const cart = (app.globalData.cart || []).map(i => ({ ...i })); this.sync(cart) },
  sync(cart) { const allChecked = cart.length > 0 && cart.every(i => i.checked); const selected = cart.filter(i => i.checked); const selectedCount = selected.reduce((n, i) => n + i.qty, 0); this.setData({ cart: cart.map(toProductView), allChecked, selectedCount, checkoutLabel: selectedCount ? `去结算(${selectedCount})` : '去结算', itemCount: cart.reduce((n, i) => n + i.qty, 0), total: selected.reduce((n, i) => n + i.price * i.qty, 0).toFixed(2) }) },
  persist(cart) { app.saveCart(cart); this.sync(app.globalData.cart) },
  toggleItem(e) { const cart = this.data.cart.map(i => ({ ...i })); const item = cart.find(i => i.id === e.currentTarget.dataset.id); if (item) item.checked = !item.checked; this.persist(cart) },
  toggleAll() { const checked = !this.data.allChecked; this.persist(this.data.cart.map(i => ({ ...i, checked }))) },
  changeQty(e) { const cart = this.data.cart.map(i => ({ ...i })); const item = cart.find(i => i.id === e.currentTarget.dataset.id); if (!item) return; item.qty = Math.max(1, item.qty + Number(e.currentTarget.dataset.step)); this.persist(cart) },
  remove(e) { this.persist(this.data.cart.filter(i => i.id !== e.currentTarget.dataset.id)) },
  checkout() { if (!this.data.selectedCount) return wx.showToast({ title: '请先选择商品', icon: 'none' }); wx.showModal({ title: '确认下单', content: `共${this.data.selectedCount}件，合计 ¥${this.data.total}`, confirmText: '提交订单', success: r => { if (r.confirm) wx.showToast({ title: '订单已提交', icon: 'success' }) } }) },
  goProduct() { wx.switchTab({ url: '/pages/product/index' }) }
})
