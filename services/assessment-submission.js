const STORAGE_KEY = 'assessment-submission-v1'

/** 当前适配本地保存；接后台时替换此函数，保留明确的结果状态。 */
async function submitAssessment(payload, storage, now = () => new Date()) {
  const record = { version: 1, status: 'saved-local', savedAt: now().toISOString(), payload: JSON.parse(JSON.stringify(payload)) }
  storage.setStorageSync(STORAGE_KEY, record)
  return { status: record.status, savedAt: record.savedAt }
}

function loadSubmission(storage) {
  try {
    const record = storage.getStorageSync(STORAGE_KEY)
    return record && record.version === 1 && record.status === 'saved-local' && record.payload ? record : null
  } catch (error) { return null }
}

module.exports = { submitAssessment, loadSubmission }
