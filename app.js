const { products } = require('./data/products.js')
const { syncCartProductDetails } = require('./utils/cart-catalog.js')

App({
  globalData: {
    statusBarHeight: 20,
    navBarHeight: 44,
    capsuleWidth: 88,
    firstScreenHeight: 0,
    userInfo: null,
    cart: []
  },

  onLaunch() {
    this.initSystemInfo()
    try { this.globalData.cart = syncCartProductDetails(wx.getStorageSync('tea-cart') || [], products) } catch (e) {}
    this.updateCartIndicator()
  },

  updateCartIndicator() {
    const count = (this.globalData.cart || []).reduce((sum, item) => sum + item.qty, 0)
    // 原生角标固定使用系统红色，数量改随导航文字呈现，沿用当前主题。
    wx.removeTabBarBadge({ index: 3 })
    wx.setTabBarItem({ index: 3, text: count ? `购物车·${count > 99 ? '99+' : count}` : '购物车' })
  },

  saveCart(cart) {
    const currentCart = syncCartProductDetails(cart, products)
    this.globalData.cart = currentCart
    try { wx.setStorageSync('tea-cart', currentCart) } catch (e) {}
    this.updateCartIndicator()
  },

  /**
   * 自定义导航栏需要自己算高度：
   * 状态栏高度 + 胶囊按钮上下留白，两段留白相等，所以 (top - statusBarHeight) * 2 + 胶囊高。
   */
  initSystemInfo() {
    const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const statusBarHeight = windowInfo.statusBarHeight || 20

    let navBarHeight = 44
    let capsuleWidth = 88

    try {
      const menuRect = wx.getMenuButtonBoundingClientRect()
      if (menuRect && menuRect.height) {
        navBarHeight = (menuRect.top - statusBarHeight) * 2 + menuRect.height
        capsuleWidth = windowInfo.windowWidth - menuRect.left + 8
      }
    } catch (err) {
      // 开发者工具里偶尔拿不到胶囊位置，回落到默认值
      console.warn('[app] getMenuButtonBoundingClientRect failed, use fallback', err)
    }

    // windowHeight 已排除原生 tabBar，所以「导航栏下方 → tabBar 上方」就是这么高。
    // 首页首屏按这个高度撑满，CTA 下面的箭头才会正好贴在 tabBar 上沿。
    const windowHeight = windowInfo.windowHeight ||
      (windowInfo.screenHeight - 50)
    const firstScreenHeight = windowHeight - statusBarHeight - navBarHeight

    Object.assign(this.globalData, {
      statusBarHeight,
      navBarHeight,
      capsuleWidth,
      firstScreenHeight
    })
  }
})
