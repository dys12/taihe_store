function normalizeMultipleSelection(question, value) {
  const allowed = new Set((question.options || []).map(option => option.value))
  const selected = Array.isArray(value) ? Array.from(new Set(value.filter(item => allowed.has(item)))) : []
  const exclusive = selected.filter(item => question.options.some(option => option.value === item && option.exclusive))
  return exclusive.length ? [exclusive[exclusive.length - 1]] : selected
}

function validateAnswer(question, value) {
  if (!question) return false
  if (question.type === 'choice') return question.options.some(option => option.value === value)
  if (question.type === 'multiple') {
    if (!Array.isArray(value)) return false
    const selected = normalizeMultipleSelection(question, value)
    return selected.length === value.length && selected.length >= (question.minSelections || 1) &&
      selected.length <= (question.maxSelections || Infinity)
  }
  if (question.type === 'number') {
    const text = String(value == null ? '' : value).trim()
    const number = Number(text)
    return /^\d+(\.\d+)?$/.test(text) && Number.isFinite(number) &&
      number > question.minExclusive && text.length <= question.maxLength
  }
  if (question.type === 'text') {
    if (typeof value !== 'string' || /[\u0000-\u001f\u007f]/.test(value)) return false
    const length = Array.from(value.trim()).length
    return length >= (question.minLength || 1) && length <= (question.maxLength || Infinity)
  }
  return false
}

function toggleMultipleSelection(question, value, optionValue) {
  const selected = normalizeMultipleSelection(question, value)
  if (!(question.options || []).some(option => option.value === optionValue)) {
    return { value: selected, error: question.errorMessage || '请选择有效选项' }
  }
  if (selected.includes(optionValue)) return { value: selected.filter(item => item !== optionValue), error: '' }
  if (question.options.some(option => option.value === optionValue && option.exclusive)) return { value: [optionValue], error: '' }
  const remaining = selected.filter(item => !question.options.some(option => option.value === item && option.exclusive))
  if (question.maxSelections && remaining.length >= question.maxSelections) {
    return { value: remaining, error: question.selectionLimitMessage || `最多选择${question.maxSelections}项` }
  }
  return { value: [...remaining, optionValue], error: '' }
}

module.exports = { validateAnswer, normalizeMultipleSelection, toggleMultipleSelection }
