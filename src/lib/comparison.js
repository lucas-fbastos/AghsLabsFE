import {
  Castle, ChartNoAxesColumn, Coins, Crosshair, Flame, Handshake, HeartPulse, Package,
  ShieldOff, Skull, Sparkles, Star, Swords, TrendingUp, Users, Wheat,
} from '@lucide/vue'
import { compact, number } from './dota.js'

const percent = value => `${Math.round(Math.abs(value) <= 1 ? value * 100 : value)}%`
const round = value => number(Math.round(value))

export const STAT_METRICS = [
  { key: 'kills', label: 'Kills', icon: Swords, format: round, primary: true },
  { key: 'deaths', label: 'Deaths', icon: Skull, format: round, primary: true, lowerIsBetter: true },
  { key: 'assists', label: 'Assists', icon: Handshake, format: round, primary: true },
  { key: 'netWorth', label: 'Net worth', icon: Coins, format: compact, primary: true },
  { key: 'heroDamage', label: 'Hero damage', icon: Crosshair, format: compact, primary: true },
  { key: 'teamFightParticipation', label: 'Fight presence', icon: Users, format: percent, primary: true },
  { key: 'level', label: 'Level', icon: Star, format: round },
  { key: 'lastHits', label: 'Last hits', icon: Wheat, format: round },
  { key: 'denies', label: 'Denies', icon: ShieldOff, format: round },
  { key: 'goldPerMinute', label: 'GPM', icon: Coins, format: round },
  { key: 'xpPerMinute', label: 'XPM', icon: TrendingUp, format: round },
  { key: 'towerDamage', label: 'Tower damage', icon: Castle, format: compact },
  { key: 'heroHealing', label: 'Healing', icon: HeartPulse, format: compact },
]

export const FIGHT_METRICS = [
  { key: 'damage', label: 'Damage', icon: Crosshair, format: compact },
  { key: 'healing', label: 'Healing', icon: HeartPulse, format: compact },
  { key: 'deaths', label: 'Deaths', icon: Skull, format: round, lowerIsBetter: true },
  { key: 'goldDelta', label: 'Gold swing', icon: Coins, format: compact },
]

export const FARM_METRICS = [
  { key: 'netWorth', label: 'Net worth', icon: Coins, format: compact },
  { key: 'xp', label: 'XP', icon: TrendingUp, format: compact },
  { key: 'lastHits', label: 'Last hits', icon: Wheat, format: round },
]

/** 'left' | 'right' | 'tie' */
export function leader(left, right, lowerIsBetter = false) {
  if (left === right) return 'tie'
  return (left > right) !== lowerIsBetter ? 'left' : 'right'
}

/** Pairs up values for metrics that both sides have; anything missing is dropped. */
export function comparableRows(metrics, left, right) {
  return metrics
    .filter(({ key }) => left?.[key] != null && right?.[key] != null)
    .map(metric => ({
      ...metric,
      left: left[metric.key],
      right: right[metric.key],
      leader: leader(left[metric.key], right[metric.key], metric.lowerIsBetter),
    }))
}

export const farmMetricsFor = checkpoints => FARM_METRICS.filter(({ key }) =>
  (checkpoints || []).filter(point => point.left?.[key] != null && point.right?.[key] != null).length > 1)

export function availableSections(comparison) {
  const items = comparison.itemComparison
  const skills = comparison.abilityComparison
  const fights = comparison.teamfightComparison
  return [
    { id: 'stats', title: 'Stats', icon: ChartNoAxesColumn, show: comparableRows(STAT_METRICS, comparison.left, comparison.right).length },
    { id: 'farm', title: 'Farm', icon: Coins, show: farmMetricsFor(comparison.farmCheckpoints).length },
    { id: 'items', title: 'Items', icon: Package, show: items?.leftFinalItems?.length && items?.rightFinalItems?.length },
    { id: 'skills', title: 'Skills', icon: Sparkles, show: skills?.leftOrder?.length && skills?.rightOrder?.length },
    { id: 'fights', title: 'Fights', icon: Flame, show: comparableRows(FIGHT_METRICS, fights?.left, fights?.right).length },
  ].filter(section => section.show)
}

const MISSING = {
  FARM_TIMELINE_UNAVAILABLE: 'farm timeline',
  PURCHASE_TIMINGS_UNAVAILABLE: 'purchase times',
  ABILITY_ORDER_UNAVAILABLE: 'skill order',
  TEAMFIGHTS_UNAVAILABLE: 'teamfights',
  TEAMFIGHT_PLAYER_DATA_PARTIAL: 'some teamfight details',
}
const sentence = code => String(code).replaceAll('_', ' ').toLowerCase().replace(/^./, letter => letter.toUpperCase())

/** One short line per player instead of one per missing field. */
export function missingDataNotes(warnings = [], leftName, rightName) {
  const notes = []
  const handled = new Set()
  for (const [prefix, name] of [['LEFT_', leftName], ['RIGHT_', rightName]]) {
    const own = warnings.filter(code => code.startsWith(prefix))
    own.forEach(code => handled.add(code))
    const missing = own.map(code => MISSING[code.slice(prefix.length)]).filter(Boolean)
    if (own.includes(`${prefix}MATCH_NOT_PARSED`)) notes.push(`${name}: match not fully parsed by OpenDota`)
    else if (missing.length) notes.push(`${name}: no ${missing.join(', ')}`)
  }
  return [...notes, ...warnings.filter(code => !handled.has(code)).map(sentence)]
}

/** Matches that a full parse could complete; one entry when both players were in the same match. */
export function unparsedMatches(comparison, leftName, rightName) {
  const matches = new Map()
  for (const [side, name] of [['left', leftName], ['right', rightName]]) {
    const matchId = comparison[side]?.matchId
    if (!matchId || !comparison.availabilityWarnings?.includes(`${side.toUpperCase()}_MATCH_NOT_PARSED`)) continue
    matches.set(matchId, matches.has(matchId) ? `${matches.get(matchId)} & ${name}` : name)
  }
  return [...matches].map(([matchId, name]) => ({ matchId, name }))
}

export function overviewNotes(warnings = [], leftName, rightName) {
  return warnings.map((warning) => {
    const [code, count] = String(warning).split('=')
    const matches = `${count} match${count === '1' ? '' : 'es'} skipped`
    if (code === 'LEFT_MATCHES_EXCLUDED') return `${leftName}: ${matches}`
    if (code === 'RIGHT_MATCHES_EXCLUDED') return `${rightName}: ${matches}`
    if (code === 'NO_SAME_HERO_PAIR') return 'No pair shares a hero, so details are locked'
    if (code === 'NO_COMPARABLE_MATCH_PAIRS') return 'No complete match pairs found'
    return sentence(code)
  })
}

export function clock(value) {
  if (value == null) return '—'
  const total = Math.max(0, Math.round(Number(value) || 0))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export const signed = (value, format = compact) => value == null ? '—' : `${value > 0 ? '+' : ''}${format(value)}`

/** The comparison page for one pair of matches. Each side is `{ accountId, match }`; `learning` is the path to go back to. */
export const chosenPairLink = (left, right, learning) => ({
  path: `/players/compare/${left.accountId}/${right.accountId}`,
  query: {
    leftMatch: left.match.matchId,
    leftSlot: left.match.playerSlot,
    rightMatch: right.match.matchId,
    rightSlot: right.match.playerSlot,
    learning,
  },
})

/** The pair in such an address, or null when any part is missing or invalid. */
export function chosenPairFrom(query) {
  const read = (key, min, max) => {
    const value = /^\d+$/.test(query[key]) ? Number(query[key]) : NaN
    return value >= min && value <= max ? value : null
  }
  const pair = {
    leftMatchId: read('leftMatch', 1, Number.MAX_SAFE_INTEGER),
    leftSlot: read('leftSlot', 0, 255),
    rightMatchId: read('rightMatch', 1, Number.MAX_SAFE_INTEGER),
    rightSlot: read('rightSlot', 0, 255),
  }
  return Object.values(pair).includes(null) ? null : pair
}
