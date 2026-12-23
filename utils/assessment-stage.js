const { isStageComplete } = require('./assessment-flow.js')

/** 生成阶段缓冲页数据；空阶段只展示待补充信息，不会进入空问卷。 */
function getStageView(config, session, stageIndex, previousIndex) {
  const stage = config.stages[stageIndex]
  const previous = config.stages[previousIndex] || config.stages[Math.max(0, stageIndex - 1)]
  const available = candidate => config.questions.some(question => question.stageId === candidate.id)
  const review = available(previous) ? previous : config.stages.slice(0, stageIndex).reverse().find(available)
  const previousComplete = isStageComplete(config, session, previous.id)
  return {
    stageTitle: stage.title,
    ready: available(stage),
    previousComplete,
    completionTitle: previousComplete ? (config.labels.completedStage || '{stage}已完成').replace('{stage}', previous.title) : '',
    pendingDescription: (config.labels.pendingStage || '{stage}问卷待补充，已填写的信息已保存。').replace('{stage}', stage.title),
    reviewStageId: review ? review.id : '',
    reviewLabel: review ? (config.labels.reviewStage || '修改{stage}').replace('{stage}', review.title) : ''
  }
}

module.exports = { getStageView }
