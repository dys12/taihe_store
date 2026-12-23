// 体质与副名取自《九体九饮配方10.6》“九体九饮产品总表”B、D列。
// benefit 为结合包装卡片概括的日常养护文案；不将原料营养关联当作产品功效。
const products = [
  { id: 'green', name: '清和·五谷饮', constitution: '平和质', benefit: '日常均衡', subtitle: '五谷果香调', price: 39, originalPrice: 49, image: '/images/products-compressed/green.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'red', name: '朝阳·姜桂饮', constitution: '阳虚质', benefit: '温暖调养', subtitle: '姜桂豆谷调', price: 39, originalPrice: 49, image: '/images/products-compressed/red.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'blue', name: '云谷·薏陈饮', constitution: '痰湿质', benefit: '轻盈调养', subtitle: '薏米赤豆陈皮谷物调', price: 39, originalPrice: 49, image: '/images/products-compressed/blue.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'brown', name: '丹果·山楂饮', constitution: '血瘀质', benefit: '日常调养', subtitle: '山楂木瓜辛香调', price: 39, originalPrice: 49, image: '/images/products-compressed/brown.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'pink', name: '素心·百合饮', constitution: '特禀质', benefit: '日常滋养', subtitle: '百合黄精谷香调', price: 39, originalPrice: 49, image: '/images/products-compressed/pink.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'navy', name: '橘隐·佛手饮', constitution: '气郁质', benefit: '舒心调养', subtitle: '佛手花草谷香调', price: 39, originalPrice: 49, image: '/images/products-compressed/navy.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'dark-green', name: '清荷·三豆饮', constitution: '湿热质', benefit: '清爽养护', subtitle: '荷叶三豆花果调', price: 39, originalPrice: 49, image: '/images/products-compressed/dark-green.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'deep-blue', name: '玉露·桑梨饮', constitution: '阴虚质', benefit: '清润滋养', subtitle: '桑梨蝶花调', price: 39, originalPrice: 49, image: '/images/products-compressed/deep-blue.jpg', category: 'herbs', categoryName: '草本' },
  { id: 'yellow', name: '山谷·参芪饮', constitution: '气虚质', benefit: '元气滋养', subtitle: '参芪山药谷香调', price: 39, originalPrice: 49, image: '/images/products-compressed/yellow.jpg', category: 'herbs', categoryName: '草本' }
]
const categories = [
  { id: 'vitamins', name: '维生素', icon: '🍊' },
  { id: 'minerals', name: '矿物质', icon: '🪨' },
  { id: 'herbs', name: '草本', icon: '🌿' },
  { id: 'probiotics', name: '益生菌', icon: '🫐' },
  { id: 'functional', name: '功能', icon: '🐟' }
]
const tabs = [
  { id: 'custom', name: '自选定制' },
  { id: 'recommend', name: '推荐搭配' },
  { id: 'packs', name: '营养包' }
]
module.exports = { products, categories, tabs }
