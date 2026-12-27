<script setup>
import { Coins, Crosshair, Swords } from '@lucide/vue'
import { compact } from '../../../lib/dota.js'

defineProps({
  team: { type: Object, required: true },
  totals: { type: Boolean, default: true },
})
</script>

<template>
  <div class="team-head">
    <h3 class="team-head-name" :class="team.side.class">{{ team.title }}</h3>
    <ul v-if="totals" class="team-head-totals" aria-label="Team totals">
      <li><Swords :size="13" aria-hidden="true" /><span class="sr-only">Kills, deaths, assists: </span>{{ team.totals.kills }}/{{ team.totals.deaths }}/{{ team.totals.assists }}</li>
      <li><Crosshair :size="13" aria-hidden="true" /><span class="sr-only">Damage: </span>{{ compact(team.totals.heroDamage) }}</li>
      <li><Coins :size="13" aria-hidden="true" /><span class="sr-only">Net worth: </span>{{ compact(team.totals.netWorth) }}</li>
    </ul>
  </div>
</template>

<style scoped>
.team-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: .3rem 1rem;
}

.team-head-name {
  overflow-wrap: anywhere;
  font-size: 1.6rem;
  line-height: 1.1;
}

.team-head-totals {
  display: flex;
  gap: .9rem;
  color: #c5cec8;
  font-size: .8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.team-head-totals li {
  display: flex;
  align-items: center;
  gap: .3rem;
}

.team-head-totals svg {
  color: var(--side);
}
</style>
