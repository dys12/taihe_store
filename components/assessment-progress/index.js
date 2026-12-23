const theme = require('../../data/theme.js')

Component({
  properties: {
    value: { type: Number, value: 0 },
    showPercentage: { type: Boolean, value: false },
    percentageText: { type: String, value: '' },
    canGoBack: { type: Boolean, value: false },
    label: { type: String, value: '答题进度' },
    previousLabel: { type: String, value: '上一题' },
    accentColor: { type: String, value: theme.primary }
  },
  methods: {
    onPrevious() { this.triggerEvent('previous') }
  }
})
