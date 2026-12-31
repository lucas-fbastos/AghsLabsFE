// Labels and slot lookups for the match page. Totals, rankings and best-in-match marks come ready from the API.
import { Coins, Crosshair, HeartPulse, Shield, Swords } from '@lucide/vue'
import { formatDuration, modeName, shortDate } from './dota.js'
import { heroName, resultOf } from './profile.js'

const SIDES = {
  RADIANT: { label: 'Radiant', class: 'radiant-text', color: '#70e2a1' },
  DIRE: { label: 'Dire', class: 'dire-text', color: '#ff777d' },
}

/** `stat` names the value the mark belongs to; marks without one are shown as a badge. */
const MARKS = {
  MOST_KILLS: { label: 'Most kills', icon: Swords, stat: 'kills' },
  MOST_DAMAGE: { label: 'Most damage', icon: Crosshair, stat: 'heroDamage' },
  RICHEST: { label: 'Richest', icon: Coins, stat: 'netWorth' },
  TOP_HEALER: { label: 'Top healer', icon: HeartPulse },
  TOP_TANK: { label: 'Top tank', icon: Shield },
}

export function matchTeams(match) {
  const { teams, bars, highlights, coreMvps } = match.insights
  const players = new Map([...match.radiantTeam, ...match.direTeam].map(player => [player.playerSlot, player]))
  const barsBySlot = new Map(bars.map(bar => [bar.playerSlot, bar]))
  return teams.map((team) => {
    const side = SIDES[team.side]
    const star = coreMvps.find(slot => team.playerSlots.includes(slot)) ?? team.playerSlots[0]
    return {
      ...team,
      side,
      title: team.name || `The ${side.label}`,
      star: players.get(star),
      players: team.playerSlots.map(slot => ({
        ...players.get(slot),
        bars: barsBySlot.get(slot),
        marks: highlights
          .filter(highlight => highlight.playerSlots.includes(slot))
          .map(highlight => ({ ...MARKS[highlight.type], value: highlight.value })),
      })),
    }
  })
}

/**
 * What to show for a saved match, seen by the player who saved it. Without an overview it only has its ID;
 * `undefined` means it is still loading.
 */
export function toSavedEntry(matchId, overview, accountId) {
  const entry = { matchId, to: `/matches/${matchId}`, loading: overview === undefined }
  if (!overview) return { ...entry, label: `Match ${matchId}. Open match.` }
  const teams = overview.teams.map((team) => {
    const side = SIDES[team.side]
    const players = team.players.map(player => ({ ...player, own: player.accountId != null && String(player.accountId) === accountId }))
    return { ...team, side, players, title: team.name || side.label }
  })
  const winner = teams.find(team => team.winner)
  const ownTeam = teams.find(team => team.players.some(player => player.own))
  const own = ownTeam?.players.find(player => player.own)
  // Someone who did not play neither won nor lost, so those matches name the winner instead.
  const outcome = own ? resultOf(winner && (ownTeam === winner ? 'WIN' : 'LOSS')) : null
  const result = outcome?.word ?? (winner ? `${winner.title} won` : 'No result recorded')
  const date = shortDate(overview.startTime)
  const score = teams.map(team => `${team.title} ${team.score ?? 'unknown'}`).join(', ')
  return {
    ...entry,
    teams,
    winner,
    result,
    resultClass: outcome ? [outcome.class, 'text-[var(--result)]'] : winner?.side.class,
    details: [date, modeName(overview.gameMode), formatDuration(overview.durationSeconds), overview.leagueName?.trim()]
      .filter(value => value && value !== '—').join(' · '),
    label: `${[own ? `${result} with ${heroName(own.hero)}` : result, score, date].filter(Boolean).join('. ')}. Open match.`,
  }
}

export function playersBySlot(match, slots) {
  return slots.map(slot => [...match.radiantTeam, ...match.direTeam].find(player => player.playerSlot === slot))
}

export const markOf = (player, stat) => player.marks.find(mark => mark.stat === stat)
export const badgesOf = player => player.marks.filter(mark => !mark.stat)
export const pair = (first, second) => `${first ?? '—'} / ${second ?? '—'}`
