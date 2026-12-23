/** 解析有效阶段及旧版本入口，避免已删除阶段进入空题页。 */
function resolveStageId(config, requestedId) {
  const exists = id => config.stages.some(stage => stage.id === id)
  if (exists(requestedId)) return requestedId
  const alias = config.stageAliases && config.stageAliases[requestedId]
  return exists(alias) ? alias : config.stages[0].id
}

module.exports = { resolveStageId }
