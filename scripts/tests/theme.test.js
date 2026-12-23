const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const theme = require('../../data/theme.js')

test('深绿主色及按钮渐变上的白字满足正文对比度，主题数据可独立维护', () => {
  for (const key of ['primary', 'gradientStart', 'gradientEnd', 'soft', 'softStrong', 'disabled']) {
    assert.match(theme[key], /^#[0-9A-F]{6}$/i)
  }
  for (const key of ['primary', 'gradientStart', 'gradientEnd']) {
    const channels = theme[key].slice(1).match(/../g).map(hex => parseInt(hex, 16) / 255)
    const linear = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
    assert(1.05 / (luminance + 0.05) >= 4.5, key + ' 的白字对比度不足')
    assert(channels[1] > channels[0] && channels[1] > channels[2], key + ' 应使用绿色')
  }
})

test('共享样式、底部导航与问卷默认进度主色一致', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../../styles/theme.wxss'), 'utf8')
  const tokens = { primary: 'primary', gradientStart: 'gradient-start', gradientEnd: 'gradient-end', soft: 'soft', softStrong: 'soft-strong', disabled: 'disabled', shadow: 'shadow', shadowStrong: 'shadow-strong' }
  for (const [key, token] of Object.entries(tokens)) assert(css.includes('--brand-' + token + ': ' + theme[key] + ';'))
  assert.equal(require('../../app.json').tabBar.selectedColor, theme.primary)
  assert.equal(require('../../data/assessment.js').accentColor, theme.primary)
  for (const name of ['assessment-progress', 'assessment-stages', 'assessment-question']) {
    const filename = path.resolve(__dirname, '../../components', name, 'index.js')
    let component
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
      require: createRequire(filename), Component(value) { component = value }
    }, { filename })
    assert.equal(component.properties.accentColor.value, theme.primary)
  }
})
