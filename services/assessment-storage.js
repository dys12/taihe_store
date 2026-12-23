const STORAGE_KEY = 'assessment-draft-v1'

function loadDraft(storage) {
  try {
    const draft = storage.getStorageSync(STORAGE_KEY)
    return draft && draft.version === 1 ? draft.session : null
  } catch (error) {
    return null
  }
}

function saveDraft(storage, session) {
  try {
    storage.setStorageSync(STORAGE_KEY, { version: 1, session })
    return true
  } catch (error) {
    return false
  }
}

module.exports = { loadDraft, saveDraft }
