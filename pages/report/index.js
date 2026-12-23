Page({
  data: { activeTab: 'mine' },
  onTabChange(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab })
  },
  onStart() {
    wx.navigateTo({ url: '/pages/assess/index' })
  }
})
