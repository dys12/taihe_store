// 首页案例展示。照片、图标、标题、说明及标签分别维护，不依赖整张设计稿。
module.exports = {
  headingLines: ['CUSTOMER', 'SNAPSHOTS'],
  subtitle: '已服务600000+用户',
  backgroundImage: '/images/customer-snapshots/header-botanical.jpg',
  planTitle: 'Ta的本草',
  hint: '左滑查看更多搭配案例',
  icons: [
    { id: 'leaf', image: '/images/customer-snapshots/icon-leaf.jpg', alt: '草本绿叶图标' },
    { id: 'balance', image: '/images/customer-snapshots/icon-balance.jpg', alt: '阴阳平衡图标' },
    { id: 'fire', image: '/images/customer-snapshots/icon-fire.jpg', alt: '暖色火焰图标' },
    { id: 'shield', image: '/images/customer-snapshots/icon-shield.jpg', alt: '蓝色防护盾牌图标' },
    { id: 'heart', image: '/images/customer-snapshots/icon-heart.jpg', alt: '紫色爱心图标' }
  ],
  cases: [
    {
      id: 'male-a', name: '男士A', meta: '34岁  城市白领',
      avatar: '/images/customer-snapshots/avatar-leaf.jpg', avatarAlt: '浅绿色圆形草本叶子头像',
      symptoms: ['熬夜失眠', '精力不足', '肠胃不适', '脱发', '易疲劳', '压力大'],
      items: [
        {
          id: 'ginseng', name: '山谷·参芪饮', sub: '益气健脾 · 提升精力',
          tags: ['补气固表', '增强体力', '改善疲劳'],
          image: '/images/customer-snapshots/male-ginseng.jpg', imageAlt: '人参、黄芪与草本茶饮'
        },
        {
          id: 'tonic', name: '补血口服液', sub: '养血安神 · 草本滋养',
          tags: ['补血养心', '改善面色', '缓解心悸'],
          image: '/images/customer-snapshots/male-tonic.jpg', imageAlt: '棕色口服液瓶与红枣草本'
        },
        {
          id: 'vitamin-c', name: '维生素C', sub: '补充营养 · 增强免疫',
          tags: ['抗氧化', '提升免疫力', '美白养肤'],
          image: '/images/customer-snapshots/male-vitamin-c.jpg', imageAlt: '柑橘切片与绿叶'
        },
        {
          id: 'footbath', name: '安睡泡脚包', sub: '助眠安神 · 缓解疲劳',
          tags: ['改善睡眠', '舒缓压力', '促进血液循环'],
          image: '/images/customer-snapshots/male-footbath.jpg', imageAlt: '棉布草本泡脚包与植物原料'
        }
      ]
    },
    {
      id: 'female-a', name: '女士A', meta: '29岁  城市白领',
      avatar: '/images/customer-snapshots/avatar-leaf.jpg', avatarAlt: '浅绿色圆形草本叶子头像',
      symptoms: ['睡眠不佳', '气色不足', '手脚易凉', '月经不调', '易疲劳', '压力大'],
      items: [
        {
          id: 'rose', name: '玫瑰阿胶饮', sub: '养颜补气 · 温和滋养',
          tags: ['补气养血', '改善气色', '温润滋养'],
          image: '/images/customer-snapshots/female-rose.jpg', imageAlt: '玫瑰、红枣与阿胶茶饮'
        },
        {
          id: 'cranberry', name: '蔓越莓益生菌', sub: '私护调理 · 肠道舒适',
          tags: ['女性私护', '调理肠胃', '清爽舒适'],
          image: '/images/customer-snapshots/female-cranberry.jpg', imageAlt: '碗装蔓越莓与白色益生菌胶囊'
        },
        {
          id: 'vitamin-e', name: '维生素E', sub: '抗氧焕采 · 日常补充',
          tags: ['抗氧化', '焕亮气色', '日常营养'],
          image: '/images/customer-snapshots/female-vitamin-e.jpg', imageAlt: '金黄色维生素软胶囊与绿叶'
        },
        {
          id: 'footbath', name: '暖宫泡脚包', sub: '温暖驱寒 · 放松助眠',
          tags: ['温暖子宫', '舒缓压力', '改善睡眠'],
          image: '/images/customer-snapshots/female-footbath.jpg', imageAlt: '草本泡脚茶包与姜片植物原料'
        }
      ]
    }
  ]
}
