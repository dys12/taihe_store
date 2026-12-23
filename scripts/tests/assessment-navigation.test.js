const test = require('node:test')
const assert = require('node:assert/strict')
const { resolveStageId } = require('../../utils/assessment-navigation.js')
const config = {
  stages: [{ id: 'basic' }, { id: 'lifestyle' }, { id: 'other' }, { id: 'generation' }],
  stageAliases: { needs: 'lifestyle', broken: 'missing' }
}

test('有效阶段保持不变，删除的旧需求阶段跳到生活习惯', () => {
  for (const stage of config.stages) assert.equal(resolveStageId(config, stage.id), stage.id)
  assert.equal(resolveStageId(config, 'needs'), 'lifestyle')
})

test('缺省、未知阶段及失效兼容目标安全回到基本信息', () => {
  for (const stageId of [undefined, '', 'missing', 'broken', '__proto__']) {
    assert.equal(resolveStageId(config, stageId), 'basic')
  }
})
