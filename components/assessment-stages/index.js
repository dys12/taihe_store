const theme = require('../../data/theme.js')

Component({
  properties: {
    stages: { type: Array, value: [] },
    activeIndex: { type: Number, value: 0 },
    accentColor: { type: String, value: theme.primary }
  }
})
