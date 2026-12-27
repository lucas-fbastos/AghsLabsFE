import { Coins, Crosshair, Eye, HeartPulse, Swords, Trophy, Zap } from '@lucide/vue'
import { compact } from './dota.js'

const wards = player => player.obsPlaced == null && player.senPlaced == null
  ? null
  : (player.obsPlaced || 0) + (player.senPlaced || 0)

const KINDS = {
  core: {
    title: 'Core MVPs',
    icon: Trophy,
    accent: '#ea73ff',
    stats: [
      { label: 'K / D / A', icon: Swords, value: p => `${p.kills ?? 0}/${p.deaths ?? 0}/${p.assists ?? 0}` },
      { label: 'Damage', icon: Crosshair, value: p => p.heroDamage == null ? null : compact(p.heroDamage) },
      { label: 'Net worth', icon: Coins, value: p => p.netWorth == null ? null : compact(p.netWorth) },
    ],
  },
  support: {
    title: 'Support MVPs',
    icon: HeartPulse,
    accent: '#70e2a1',
    stats: [
      { label: 'Healing', icon: HeartPulse, value: p => { const v = p.heroHeal ?? p.heroHealing; return v == null ? null : compact(v) } },
      { label: 'Stuns', icon: Zap, value: p => p.stuns == null ? null : `${Number(p.stuns).toFixed(1)}s` },
      { label: 'Wards', icon: Eye, value: p => wards(p) },
    ],
  },
}

export const mvpKind = kind => KINDS[kind]

// Unparsed matches have no stun or ward data, so those stats are dropped rather than shown as zero.
export const mvpStats = (player, kind) => KINDS[kind].stats
  .map(({ label, icon, value }) => ({ label, icon, value: value(player) }))
  .filter(stat => stat.value != null)
