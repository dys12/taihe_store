// 首页焕新区域：文字、六张独立照片、位置和尺寸均可单独替换。
// x/y/width 为画布百分比，其余尺寸使用 rpx；不依赖图片中嵌入文字。
module.exports = {
  heading: 'AWAKEN RENEWAL',
  subtitle: '每日一袋 开启内在焕新',
  canvasHeight: 1000,
  center: {
    brandTitle: '十六本草', dateLines: ['20XX', '20XX'],
    titleLines: ['药食同源 ×', '营养素定制'], subtitle: 'AI定制调养方案',
    image: '/images/home-renewal/package-landscape.jpg', imageAlt: '花草与青绿色山水插画',
    x: 30, y: 32, width: 40, height: 380, artHeight: 176
  },
  features: [
    {
      id: 'constitution', title: '九种体质', subtitle: '辨体调养 更懂自己',
      image: '/images/home-renewal/constitution.jpg', imageAlt: '草木环绕的人形插画',
      x: 10, y: 1, width: 32, imageHeight: 180
    },
    {
      id: 'oxidation', title: '氧化抗衰', subtitle: '焕活状态 由内而外',
      image: '/images/home-renewal/oxidation.jpg', imageAlt: '浅绿色分子与绿叶插画',
      x: 61, y: 7, width: 33, imageHeight: 180
    },
    {
      id: 'balance', title: '气血阴阳', subtitle: '平衡调理 守护日常',
      image: '/images/home-renewal/balance.jpg', imageAlt: '暖色阴阳图形插画',
      x: 0, y: 37, width: 29, imageHeight: 180
    },
    {
      id: 'immunity', title: '增强免疫力', subtitle: '提升防护 安心守护',
      image: '/images/home-renewal/immunity.jpg', imageAlt: '绿叶与绿色防护盾牌插画',
      x: 69, y: 49, width: 30, imageHeight: 180
    },
    {
      id: 'organs', title: '十二脏腑', subtitle: '脏腑同调 草本滋养',
      image: '/images/home-renewal/organs.jpg', imageAlt: '绿叶环绕的脏腑插画',
      x: 34, y: 72, width: 32, imageHeight: 170
    }
  ]
}
