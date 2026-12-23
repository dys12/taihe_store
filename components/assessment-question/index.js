const theme = require('../../data/theme.js')

Component({
  properties: {
    question: { type: Object, value: null },
    value: { type: String, value: '' },
    confirmLabel: { type: String, value: '下一题' },
    selectedCount: { type: Number, value: 0 },
    notice: { type: String, value: '' },
    submitting: { type: Boolean, value: false },
    answerValid: { type: Boolean, value: false },
    accentColor: { type: String, value: theme.primary }
  },
  methods: {
    onSelect(e) {
      this.triggerEvent('choose', { questionId: this.properties.question.id, value: e.currentTarget.dataset.value })
    },
    onInput(e) {
      this.triggerEvent('inputchange', { questionId: this.properties.question.id, value: e.detail.value })
    },
    onConfirm() {
      this.triggerEvent('confirm', { questionId: this.properties.question.id })
    }
  }
})
