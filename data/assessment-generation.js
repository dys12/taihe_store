// 生成问卷：从原最后一页独立成阶段，保留 packageName 以恢复已有草稿。
module.exports = [
  {
    id: 'packageName', stageId: 'generation', type: 'text', layout: 'package-name',
    title: '填写本草名，生成问卷', hint: '该名称会出现在产品包装上',
    placeholder: '请输入本草名', minLength: 1, maxLength: 12,
    errorMessage: '请输入1–12个字的本草名', confirmLabel: '生成问卷',
    packaging: { brandTitle: '十六本草', greeting: 'Hello,', caption: 'Personalized Dietary Supplements', image: '' }
  }
]
