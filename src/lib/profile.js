// Labels and number formats for the player profile. Every figure comes ready from the API.
import { shortDate } from './dota.js'

const RESULTS = {
  WIN: { word: 'Win', letter: 'W', class: 'result-win' },
  LOSS: { word: 'Loss', letter: 'L', class: 'result-loss' },
}
const NO_RESULT = { word: 'No result', letter: '?', class: 'result-none' }
const MEDALS = ['', 'Herald', 'Guardian', 'Crusader', 'Archon', 'Legend', 'Ancient', 'Divine', 'Immortal']

export const resultOf = result => RESULTS[result] || NO_RESULT
export const heroName = hero => hero?.localizedName || 'Unknown hero'
export const percent = rate => `${Math.round(rate * 100)}%`
export const whole = value => Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
export const wholeOrDash = value => value == null ? '—' : whole(value)
export const oneDecimal = value => value.toFixed(1)
export const upToTwoDecimals = value => Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value)
export const gamesText = games => `${games} ${games === 1 ? 'game' : 'games'}`

export const countText = ({ value, count = value, atLeast }) => `${count}${atLeast ? '+' : ''}`
export const streakNoun = ({ type, count }) => type === 'WIN'
  ? (count === 1 ? 'win' : 'wins')
  : (count === 1 ? 'loss' : 'losses')
export const heroStreakText = streak => `${countText(streak)} ${streakNoun(streak)} in a row with this hero`

/** 80 is Immortal, 53 is Legend 3. */
export function rankName(tier) {
  const medal = MEDALS[Math.floor((tier || 0) / 10)]
  if (!medal) return ''
  return tier % 10 ? `${medal} ${tier % 10}` : medal
}

/** Without any wins or losses there is no rate, and no lifetime record worth showing. */
export const lifetimeOf = overview => overview?.lifetime?.winRate == null ? null : overview.lifetime

export function deltaOf(change) {
  if (change == null) return null
  const points = (Math.abs(change) * 100).toFixed(1)
  if (points === '0.0') return { text: 'same as lifetime', direction: null }
  return { text: `${points} pts vs lifetime`, direction: change > 0 ? 'up' : 'down' }
}

export const FARM_STATS = [
  { key: 'goldPerMinute', label: 'GPM' },
  { key: 'xpPerMinute', label: 'XPM' },
  { key: 'lastHits', label: 'Last hits' },
]

export const kdaText = ({ kills, deaths, assists }) => [kills, deaths, assists].map(value => value ?? '—').join('/')

export function matchLabel(match) {
  const scored = [match.kills, match.deaths, match.assists].some(value => value != null)
  const details = [
    `${resultOf(match.result).word} with ${heroName(match.hero)}`,
    scored && kdaText(match),
    shortDate(match.startTime),
    match.heroStreak?.highlight && heroStreakText(match.heroStreak),
  ].filter(Boolean)
  return `${details.join(', ')}. Open match.`
}
