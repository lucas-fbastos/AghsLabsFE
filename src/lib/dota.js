const CDN = 'https://cdn.cloudflare.steamstatic.com'

export function imageUrl(path) {
  if (!path || typeof path !== 'string') return ''
  if (path.startsWith('/')) return `${CDN}${path}`
  if (/^https:\/\//i.test(path)) return path
  return ''
}

export function formatDuration(value) {
  if (value == null) return '—'
  let seconds = 0
  if (typeof value === 'number') seconds = value
  else {
    const iso = String(value).match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i)
    if (iso) seconds = Number(iso[1] || 0) * 3600 + Number(iso[2] || 0) * 60 + Number(iso[3] || 0)
    else if (/^\d+$/.test(String(value))) seconds = Number(value)
  }
  if (!seconds) return '—'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = Math.floor(seconds % 60)
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}` : `${minutes}:${String(remainder).padStart(2, '0')}`
}

// "Dec 15", with the year when it is not the current one.
export function shortDate(value) {
  if (!value) return ''
  const numeric = Number(value)
  const date = new Date(Number.isFinite(numeric) && numeric < 1e12 ? numeric * 1000 : value)
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year }).format(date)
}

export const number = (value) => value == null ? '—' : Intl.NumberFormat('en-US').format(value)
export const compact = (value) => value == null ? '—' : Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
// Some names hold only invisible or combining characters, which would show as a blank.
const visible = (name) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(name || '') ? name : ''
export const displayName = (player) => visible(player?.personaName) || visible(player?.name) || 'Anonymous player'
export const modeName = (mode) => (mode || 'Unknown').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

// Transparent 400x250 cutouts that sit next to every hero portrait on Valve's CDN.
export function heroCropUrl(path) {
  const url = imageUrl(path)
  return url.includes('/heroes/') && !/\/heroes\/(crops|icons)\//.test(url)
    ? url.replace('/heroes/', '/heroes/crops/')
    : ''
}

/** Our own copy of the minimap icon. The path may end in a bare "?". */
export function heroIconUrl(hero) {
  const slug = hero?.image?.match(/\/heroes\/([a-z_]+)\.png/)?.[1]
  return slug ? `/images/hero-icons/${slug}.png` : ''
}

export const itemIconUrl = key => key ? `${CDN}/apps/dota2/images/dota_react/items/${key}.png` : ''

export const ATTRIBUTES = [
  { key: 'str', label: 'Strength' },
  { key: 'agi', label: 'Agility' },
  { key: 'int', label: 'Intelligence' },
  { key: 'all', label: 'Universal' },
]
export const attributeName = key => ATTRIBUTES.find(attribute => attribute.key === key)?.label || 'Universal'
