// 健康目标：保留稳定的 other 阶段ID，兼容既有答案；文案与选项可由后台配置替换。
module.exports = [
  {
    id: 'supplementExpectations', stageId: 'other', type: 'choice', layout: 'pills',
    title: '以往服用补剂时，你通常希望多久看到身体的变化？', errorMessage: '请选择你期望的时间',
    options: [
      { value: 'week', label: '1周' }, { value: 'month', label: '1个月' },
      { value: 'threeMonths', label: '3个月' }, { value: 'longTerm', label: '相信长期服用，效果更佳' }
    ]
  },
  {
    id: 'brandPriorities', stageId: 'other', type: 'multiple', layout: 'pills',
    title: '挑选补剂品牌时，你最看中的因素有哪些？', hint: '多选', minSelections: 1,
    errorMessage: '请选择你看重的因素',
    options: [
      { value: 'quality', label: '品质：成分、形态、剂量' }, { value: 'reputation', label: '品牌知名度' },
      { value: 'professionalService', label: '营养师专业服务' }, { value: 'convenience', label: '便携性' },
      { value: 'packaging', label: '包装好看精美' }, { value: 'recommendation', label: '别人都在吃或别人推荐' }
    ]
  },
  {
    id: 'nutritionistServices', stageId: 'other', type: 'multiple', layout: 'two-column',
    title: '你希望营养师提供什么服务？', hint: '多选', minSelections: 1,
    errorMessage: '请选择你希望获得的服务',
    options: [
      { value: 'reminders', label: '每日服用提醒' }, { value: 'precautions', label: '服用注意事项' },
      { value: 'offers', label: '品牌活动及优惠' }, { value: 'selectionAdvice', label: '如何选择补剂' },
      { value: 'consultation', label: '一对一健康咨询' }, { value: 'all', label: '以上都需要', exclusive: true },
      { value: 'other', label: '其他' }
    ]
  },
  {
    id: 'discoveryChannel', stageId: 'other', type: 'choice', layout: 'two-column',
    title: '请问你是从哪里了解到十六本草的？', hint: '单选', errorMessage: '请选择了解我们的渠道',
    options: [
      { value: 'professional', label: '医生或营养师' }, { value: 'friend', label: '朋友推荐' },
      { value: 'moments', label: '朋友圈' }, { value: 'wechatVideo', label: '视频号' },
      { value: 'xiaohongshu', label: '小红书' }, { value: 'wechatArticle', label: '公众号文章' },
      { value: 'weibo', label: '微博' }, { value: 'douyin', label: '抖音' },
      { value: 'otherOnline', label: '其他线上渠道' }, { value: 'otherOffline', label: '其他线下渠道' }
    ]
  }
]
