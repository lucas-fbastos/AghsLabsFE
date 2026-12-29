/** Local storage as JSON. Storage can be blocked or edited by hand, so nothing here throws. */
export function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export function writeJson(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch { /* The value then lasts until the page reloads. */ }
}
