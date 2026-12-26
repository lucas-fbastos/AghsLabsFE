import { Coins, Crosshair, Eye, HeartPulse, Swords, Trophy, Zap } from '@lucide/vue'
import { compact, coreMvpScore, supportMvpScore } from './dota.js'

const netWorth = player => player.netWorth ?? (player.gold || 0) + (player.goldSpent || 0)
const wards = player => player.obsPlaced == null && player.senPlaced == null
  ? null
  : (player.obsPlaced || 0) + (player.senPlaced || 0)

const KINDS = {
  core: {
    title: 'Core MVPs',
    icon: Trophy,
    accent: '#ea73ff',
    score: coreMvpScore,
    stats: [
      { label: 'K / D / A', icon: Swords, value: p => `${p.kills ?? 0}/${p.deaths ?? 0}/${p.assists ?? 0}` },
      { label: 'Damage', icon: Crosshair, value: p => p.heroDamage == null ? null : compact(p.heroDamage) },
      { label: 'Net worth', icon: Coins, value: p => compact(netWorth(p)) },
    ],
  },
  support: {
    title: 'Support MVPs',
    icon: HeartPulse,
    accent: '#70e2a1',
    score: supportMvpScore,
    stats: [
      { label: 'Healing', icon: HeartPulse, value: p => { const v = p.heroHeal ?? p.heroHealing; return v == null ? null : compact(v) } },
      { label: 'Stuns', icon: Zap, value: p => p.stuns == null ? null : `${Number(p.stuns).toFixed(1)}s` },
      { label: 'Wards', icon: Eye, value: p => wards(p) },
    ],
  },
}

export const mvpKind = kind => KINDS[kind]

export const rankMvps = (players, kind) => [...players]
  .sort((a, b) => KINDS[kind].score(b) - KINDS[kind].score(a))
  .slice(0, 3)

// Unparsed matches have no stun or ward data, so those stats are dropped rather than shown as zero.
export const mvpStats = (player, kind) => KINDS[kind].stats
  .map(({ label, icon, value }) => ({ label, icon, value: value(player) }))
  .filter(stat => stat.value != null)
