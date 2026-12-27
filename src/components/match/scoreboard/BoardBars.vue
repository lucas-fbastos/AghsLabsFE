<script setup>
import { ref, useId } from 'vue'
import { RouterLink } from 'vue-router'
import { motion } from 'motion-v'
import { ChevronDown, Coins, Crosshair, Swords, TrendingUp, UserRound, Wheat } from '@lucide/vue'
import { compact, displayName } from '../../../lib/dota.js'
import { markOf, pair } from '../../../lib/match.js'
import ItemSlots from '../../ItemSlots.vue'
import KdaScore from '../../profile/KdaScore.vue'
import CollapseBody from '../../ui/CollapseBody.vue'
import HeroFrame from '../../ui/HeroFrame.vue'
import StatIcon from '../../ui/StatIcon.vue'
import BestBadges from './BestBadges.vue'
import BestStat from './BestStat.vue'
import StatPicker from './StatPicker.vue'
import TeamHead from './TeamHead.vue'

defineProps({ teams: { type: Array, required: true } })
const STATS = [
  { key: 'heroDamage', label: 'Damage', icon: Crosshair },
  { key: 'netWorth', label: 'Net worth', icon: Coins },
  { key: 'kills', label: 'Kills', icon: Swords },
]
const id = useId()
const stat = ref('heroDamage')
const open = ref(null)
const toggle = (slot) => { open.value = open.value === slot ? null : slot }
</script>

<template>
  <div>
    <StatPicker v-model="stat" :options="STATS" label="Stat to compare" class="mb-4" />
    <div class="bar-board">
      <section v-for="team in teams" :key="team.side.label" class="bar-team v-panel" :style="{ '--side': team.side.color }" :aria-label="team.title">
        <TeamHead :team="team" class="px-3 pt-3 pb-2" />
        <ul>
          <li v-for="(player, index) in team.players" :key="player.playerSlot" class="bar-item">
            <button type="button" class="bar-row" :aria-expanded="open === player.playerSlot" :aria-controls="`${id}-${player.playerSlot}`" @click="toggle(player.playerSlot)">
              <HeroFrame :hero="player.hero" class="bar-art" />
              <span class="min-w-0">
                <span class="bar-top">
                  <span class="bar-name">{{ displayName(player) }}</span>
                  <template v-for="mark in player.marks" :key="mark.label">
                    <span v-if="mark.stat !== stat" class="bar-mark"><component :is="mark.icon" :size="13" aria-hidden="true" /><span class="sr-only">{{ mark.label }}</span></span>
                  </template>
                  <BestStat :player="player" :stat="stat" class="bar-value">{{ compact(player[stat]) }}</BestStat>
                </span>
                <span class="bar-track">
                  <motion.span
                    class="bar-fill"
                    :class="markOf(player, stat) && 'bar-fill-best'"
                    :style="{ width: `${player.bars[stat] * 100}%` }"
                    :initial="{ scaleX: 0 }"
                    :while-in-view="{ scaleX: 1 }"
                    :in-view-options="{ once: true }"
                    :transition="{ duration: 0.7, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }"
                  />
                </span>
              </span>
              <ChevronDown :size="17" class="text-[#aab4b1] transition-transform duration-300 motion-reduce:transition-none" :class="open === player.playerSlot && 'rotate-180'" aria-hidden="true" />
            </button>
            <div :id="`${id}-${player.playerSlot}`">
              <CollapseBody :open="open === player.playerSlot">
                <div class="bar-more">
                  <p class="flex flex-wrap items-center gap-2 text-xs text-[#aab4b1]">
                    {{ player.hero?.localizedName || 'Unknown hero' }}<template v-if="player.level"> · Lvl {{ player.level }}</template><BestBadges :player="player" />
                  </p>
                  <div class="bar-stats">
                    <StatIcon :icon="Swords" label="K / D / A" value=""><KdaScore :match="player" /></StatIcon>
                    <StatIcon v-if="stat !== 'heroDamage'" :icon="Crosshair" label="Damage" :value="compact(player.heroDamage)" />
                    <StatIcon v-if="stat !== 'netWorth'" :icon="Coins" label="Net worth" :value="compact(player.netWorth)" />
                    <StatIcon :icon="Wheat" label="Last hits / denies" :value="pair(player.lastHits, player.denies)" />
                    <StatIcon :icon="TrendingUp" label="GPM / XPM" :value="pair(player.goldPerMin, player.xpPerMin)" />
                  </div>
                  <ItemSlots :items="player.items" />
                  <RouterLink v-if="player.accountId" :to="`/players/${player.accountId}`" class="bar-profile"><UserRound :size="15" aria-hidden="true" />View profile</RouterLink>
                </div>
              </CollapseBody>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.bar-board {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 1rem;
}

.bar-team {
  --stat-accent: var(--side);
  overflow: hidden;
  border-left-color: var(--side);
}

.bar-item {
  border-top: 1px solid rgba(255, 255, 255, .08);
}

.bar-row {
  display: grid;
  width: 100%;
  grid-template-columns: 3.4rem minmax(0, 1fr) auto;
  align-items: center;
  gap: .65rem;
  padding: .3rem .7rem .3rem .55rem;
  text-align: left;
}

.bar-row:active {
  background: rgba(255, 255, 255, .06);
}

.bar-row:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -3px;
}

.bar-art {
  --frame-base: 3rem;
  --frame-accent: var(--side);
}

.bar-top {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: .35rem;
  margin-bottom: .3rem;
  line-height: 1.3;
}

.bar-name {
  overflow: hidden;
  color: #f4f1e7;
  font-size: .9rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar-mark {
  flex: none;
  color: #f5c84c;
}

.bar-value {
  margin-left: auto;
  color: #edf0e9;
  font-size: .9rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.bar-value.best-stat-marked {
  color: #f5c84c;
}

.bar-track {
  display: block;
  height: 8px;
  overflow: hidden;
  border-radius: 2px;
  background: rgba(255, 255, 255, .08);
}

.bar-fill {
  display: block;
  height: 100%;
  background: var(--side);
  transform-origin: left;
  transition: width .5s cubic-bezier(.22, 1, .36, 1);
}

.bar-fill-best {
  background: linear-gradient(90deg, var(--side), #f5c84c);
}

.bar-more {
  display: grid;
  gap: .75rem;
  padding: .4rem .8rem .9rem;
}

.bar-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .7rem;
}

.bar-profile {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  border: 1px solid var(--accent-border);
  border-radius: .3rem .8rem;
  color: #f3b4ff;
  font-size: .85rem;
  font-weight: 700;
}

.bar-profile:active {
  background: var(--accent-soft);
}

@media (min-width: 640px) {
  .bar-row {
    grid-template-columns: 4.6rem minmax(0, 1fr) auto;
  }

  .bar-art {
    --frame-base: 3.8rem;
  }

  .bar-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .bar-board {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar-fill {
    transition: none;
  }
}
</style>
