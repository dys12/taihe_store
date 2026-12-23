// 纯数据配置：题目顺序、显示条件、文案和素材可由后台返回同结构的数据替换。
const lifestyleQuestions = require('./assessment-lifestyle.js')
const otherQuestions = require('./assessment-other.js')
const generationQuestions = require('./assessment-generation.js')
const theme = require('./theme.js')

module.exports = {
  brandTitle: '十六本草',
  accentColor: theme.primary,
  transition: { duration: 1800, animationDelay: 60, image: '/images/products-compressed/brown.jpg' },
  labels: {
    previous: '上一题', next: '下一题', finish: '完成本阶段', entering: '正在进入',
    completedStage: '{stage}已完成', pendingStage: '{stage}问卷待补充，已填写的信息已保存。', reviewStage: '修改{stage}'
  },
  stages: [
    { id: 'basic', title: '基本信息', finishLabel: '完成基本信息' },
    { id: 'lifestyle', title: '生活习惯', finishLabel: '进入下一部分' },
    { id: 'other', title: '健康目标', finishLabel: '生成问卷' },
    { id: 'generation', title: '生成问卷' }
  ],
  stageAliases: { needs: 'lifestyle' },
  submission: {
    localTitle: '问卷已保存到本机',
    localDescription: '你的答案和本草名已保存。后台提交与评估报告服务接通后，可继续生成报告。',
    reviewLabel: '返回修改', errorMessage: '问卷暂未保存成功，请重试'
  },
  questions: [
    {
      id: 'gender', stageId: 'basic', type: 'choice', layout: 'cards',
      title: '你的性别', hint: '单选', errorMessage: '请选择你的性别',
      options: [
        { value: 'male', label: '男', image: '/images/assess/gender-male.png' },
        { value: 'female', label: '女', image: '/images/assess/gender-female.png' }
      ]
    },
    {
      id: 'physiologicalStatus', stageId: 'basic', type: 'choice', layout: 'pills',
      title: '你现在处于以下哪一种特殊生理状态呢？', hint: '单选',
      visibleWhen: { questionId: 'gender', equals: 'female' }, errorMessage: '请选择你的生理状态',
      options: [
        { value: 'preparing', label: '备孕中' },
        { value: 'pregnant', label: '怀孕中' },
        { value: 'breastfeeding', label: '哺乳期' },
        { value: 'none', label: '以上都没有' }
      ]
    },
    {
      id: 'age', stageId: 'basic', type: 'choice', layout: 'pills',
      title: '你的年龄？', hint: '单选', errorMessage: '请选择你的年龄',
      options: [
        { value: 'under18', label: '小于18岁' },
        { value: '18-24', label: '18-24岁' },
        { value: '25-29', label: '25-29岁' },
        { value: '30-39', label: '30-39岁' },
        { value: '40-49', label: '40-49岁' },
        { value: 'over50', label: '50岁以上' }
      ]
    },
    {
      id: 'weight', stageId: 'basic', type: 'number',
      title: '你的体重是？', hint: '单位（kg），请输入你的体重',
      unit: 'kg', placeholder: '请输入体重', maxLength: 5,
      minExclusive: 0, errorMessage: '请输入有效体重'
    },
    {
      id: 'height', stageId: 'basic', type: 'number',
      title: '你的身高是？', hint: '单位（cm），如：身高1米75，请填175',
      unit: 'cm', placeholder: '请输入身高', maxLength: 5,
      minExclusive: 0, errorMessage: '请输入有效身高'
    },
    ...lifestyleQuestions,
    ...otherQuestions,
    ...generationQuestions
  ]
}
