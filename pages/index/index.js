const app = getApp()
const {
  navCta,
  heroSlides,
  heroFooter,
  promos,
  quickActions,
  renewalContent,
  snapshotContent,
  reviews
} = require('../../data/home.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    navHeight: 64,
    navSolid: false,
    firstScreenHeight: 0,

    navCta,
    heroSlides,
    heroFooter,
    promos,
    quickActions,
    renewalContent,
    snapshotContent,
    reviews,

    starArr: [1, 2, 3, 4, 5],
    reviewIndex: 0
  },

  onLoad() {
    const { statusBarHeight, navBarHeight, firstScreenHeight } = app.globalData
    this.setData({
      statusBarHeight,
      navBarHeight,
      // 导航栏固定在顶部后脱离了文档流，页面用等高的 padding-top 把它原来的位置让出来
      navHeight: statusBarHeight + navBarHeight,
      firstScreenHeight
    })
  },

  /* 滚动时隔一条边线出来。onPageScroll 触发很密，
     所以只在状态真的翻转时才 setData，避免每帧都重渲染。 */
  onPageScroll(e) {
    const navSolid = e.scrollTop > 4
    if (navSolid !== this.data.navSolid) {
      this.setData({ navSolid })
    }
  },

  // ---------------------------------------------------------- 交互

  /* 首页所有定制入口（导航栏 / 首屏 / 焕新区域 / 案例区）统一进问卷入口页 */
  onAssess() {
    wx.navigateTo({ url: '/pages/assess/index' })
  },

  onQuick(e) {
    wx.showToast({ title: `「${e.currentTarget.dataset.title}」待接入`, icon: 'none' })
  },

  onAllReviews() {
    wx.showToast({ title: '评价列表待开发', icon: 'none' })
  },

  onReviewChange(e) {
    this.setData({ reviewIndex: e.detail.current })
  },

  onCoin() {
    wx.showToast({ title: '橘币抵扣待接入', icon: 'none' })
  },

  onBackTop() {
    wx.pageScrollTo({ scrollTop: 0, duration: 300 })
  },

  onShareAppMessage() {
    return {
      title: '十六本草 · 私人定制 专业营养',
      path: '/pages/index/index'
    }
  },

  onShareTimeline() {
    return { title: '十六本草 · 私人定制营养' }
  }
})
