/**
 * 首页内容
 * 文案结构对照真机截图，接后端时替换成接口返回即可。
 */
const theme = require('./theme.js')
const reviewAvatar = `linear-gradient(135deg,${theme.gradientStart},${theme.gradientEnd})`

/* 导航栏右侧的描边胶囊按钮 */
const navCta = '开始AI定制'

/* 首屏轮播：整屏大图，文案做在图里
   换图 = 把 images/hero/ 下的文件替换掉，文件名保持一致即可。
   图片比例、导出尺寸见 README「首屏轮播图怎么给」一节。 */
const heroSlides = [
  { id: 'h1', image: '/images/hero/hero-1.jpg' },   // 定制营养素 · 药食同源轻养方案
  { id: 'h2', image: '/images/hero/hero-2.jpg' },   // 由内轻养 · 焕活好状态
  { id: 'h3', image: '/images/hero/hero-3.jpg' }    // 植物草本饮料
]

/* 首屏下方通栏 */
const heroFooter = {
  note: '一日一袋 | 顺丰派送',
  cta: '开始定制',
  tag: '橘币抵现金'
}

/* PROMOS 活动专区 */
const promos = [
  { id: 'pm1', title: ['定制营养'], theme: 'amber', image: '/images/promos/promo-nutrition.jpg' },
  { id: 'pm2', title: ['定制', '减肥'], theme: 'green', image: '/images/promos/promo-light.jpg' }
]

/* 活动区下方三个快捷入口 */
const quickActions = [
  { id: 'q1', icon: 'wechat', title: '关注公众号', sub: '收获更多健康科普' },
  { id: 'q2', icon: 'invite', title: '邀请返现金', sub: '邀好友做营养评估' },
  { id: 'q3', icon: 'person', title: '添加健康管家', sub: '免费1V1健康咨询' }
]

/* 首页焕新区域：原生文字与独立照片配置 */
const renewalContent = require('./home-renewal.js')

/* CUSTOMER SNAPSHOTS 用户案例 */
const snapshotContent = require('./customer-snapshots.js')

/* 真实用户评价 */
const reviews = [
  {
    id: 'r1',
    rating: 5,
    text: '以前从不敢相信营养素可以改善健康，真的很佩服本草，希望能够一如既往提供高品质的营养素！',
    name: '马女士',
    level: 'Lv.1',
    tags: ['回头客'],
    meta: '本草1年用户',
    avatarBg: reviewAvatar,
    shot: '#EDE6DC'
  },
  {
    id: 'r2',
    rating: 5,
    text: '每天一袋很方便，出差直接塞包里。营养师会定期回访，根据状态帮我调整配方，比单买一堆瓶子省心太多。',
    name: '陈先生',
    level: 'Lv.2',
    tags: ['回头客'],
    meta: '本草2年用户',
    avatarBg: reviewAvatar,
    shot: '#E3E7EE'
  },
  {
    id: 'r3',
    rating: 5,
    text: '测评做得很细，把我的作息和饮食都问到了。吃了两个月，下午不再犯困，晨起也没那么沉。',
    name: '林女士',
    level: 'Lv.1',
    tags: [],
    meta: '本草半年用户',
    avatarBg: reviewAvatar,
    shot: '#E4EDE6'
  }
]

module.exports = {
  navCta,
  heroSlides,
  heroFooter,
  promos,
  quickActions,
  renewalContent,
  snapshotContent,
  reviews
}
