<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Coins, Package, Swords } from '@lucide/vue'
import { compact } from '../../../lib/dota.js'
import ItemSlots from '../../ItemSlots.vue'
import KdaScore from '../../profile/KdaScore.vue'
import BestBadges from './BestBadges.vue'
import BestStat from './BestStat.vue'
import PlayerLink from './PlayerLink.vue'
import StatPicker from './StatPicker.vue'
import TeamHead from './TeamHead.vue'

defineProps({ teams: { type: Array, required: true } })
const VIEWS = [
  { key: 'fight', label: 'Fight', icon: Swords },
  { key: 'farm', label: 'Farm', icon: Coins },
  { key: 'items', label: 'Items', icon: Package },
]
const tight = (first, second) => `${first ?? '—'}/${second ?? '—'}`
const view = ref('fight')
const wide = useMediaQuery('(min-width: 1024px)')
const shown = computed(() => Object.fromEntries(VIEWS.map(({ key }) => [key, wide.value || view.value === key])))
</script>

<template>
  <div>
    <StatPicker v-if="!wide" v-model="view" :options="VIEWS" label="Stats to show" class="tab-picker" />
    <section v-for="team in teams" :key="team.side.label" class="tab-team v-panel" :style="{ '--side': team.side.color }">
      <TeamHead :team="team" :totals="false" class="px-3 pt-3 pb-1 lg:px-5" />
      <table class="tab-table" :aria-label="team.title">
        <thead>
          <tr>
            <th scope="col" class="tab-player">Player</th>
            <template v-if="shown.fight"><th scope="col" class="tab-kda">K / D / A</th><th scope="col" class="tab-value">Damage</th></template>
            <template v-if="shown.farm"><th scope="col" class="tab-value">Net worth</th><th scope="col" class="tab-pair">LH/DN</th><th scope="col" class="tab-pair tab-rate">GPM/XPM</th></template>
            <th v-if="shown.items" scope="col" class="tab-items">Items</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="player in team.players" :key="player.playerSlot">
            <td class="tab-player">
              <PlayerLink :player="player"><span v-if="shown.fight" class="tab-badges"><BestBadges :player="player" /></span></PlayerLink>
            </td>
            <template v-if="shown.fight">
              <td><BestStat :player="player" stat="kills"><KdaScore :match="player" /></BestStat></td>
              <td><BestStat :player="player" stat="heroDamage">{{ compact(player.heroDamage) }}</BestStat></td>
            </template>
            <template v-if="shown.farm">
              <td><BestStat :player="player" stat="netWorth">{{ compact(player.netWorth) }}</BestStat></td>
              <td class="tab-quiet">{{ tight(player.lastHits, player.denies) }}</td>
              <td class="tab-quiet">{{ tight(player.goldPerMin, player.xpPerMin) }}</td>
            </template>
            <td v-if="shown.items" class="tab-items"><ItemSlots :items="player.items" /></td>
          </tr>
        </tbody>
        <tfoot v-if="shown.fight || shown.farm">
          <tr>
            <th scope="row" class="tab-player">Total</th>
            <template v-if="shown.fight"><td>{{ team.totals.kills }}/{{ team.totals.deaths }}/{{ team.totals.assists }}</td><td>{{ compact(team.totals.heroDamage) }}</td></template>
            <template v-if="shown.farm"><td>{{ compact(team.totals.netWorth) }}</td><td></td><td></td></template>
            <td v-if="shown.items"></td>
          </tr>
        </tfoot>
      </table>
    </section>
  </div>
</template>

<style scoped>
/* Stays in reach while scrolling through both teams. */
.tab-picker {
  position: sticky;
  z-index: 5;
  top: .5rem;
  margin-bottom: .9rem;
  border-radius: 99px;
  background: #151515;
  box-shadow: 0 0 0 .4rem #151515;
}

.tab-team {
  border-left-color: var(--side);
}

.tab-team + .tab-team {
  margin-top: 1rem;
}

/* Fixed widths keep both teams' columns lined up. */
.tab-table {
  width: 100%;
  table-layout: fixed;
  font-size: .82rem;
  font-variant-numeric: tabular-nums;
}

.tab-table th,
.tab-table td {
  padding: .35rem .3rem;
  text-align: right;
  white-space: nowrap;
}

.tab-table thead th {
  color: #aab4b1;
  font-size: .7rem;
  font-weight: 600;
}

.tab-table td {
  color: #edf0e9;
  font-weight: 700;
}

.tab-kda {
  width: 5.9rem;
}

.tab-value {
  width: 4.7rem;
}

.tab-pair {
  width: 3.4rem;
}

.tab-rate {
  width: 4.1rem;
}

.tab-table .tab-quiet {
  color: #c5cec8;
  font-weight: 500;
}

.tab-table tbody tr,
.tab-table tfoot tr {
  border-top: 1px solid rgba(255, 255, 255, .08);
}

.tab-table .tab-player {
  --link-art: 2.9rem;
  --link-art-height: 2.7rem;
  --link-gap: .45rem;
  --link-name: .85rem;
  --link-hero: .7rem;
  padding-left: .55rem;
  text-align: left;
}

.tab-table th:last-child,
.tab-table td:last-child {
  padding-right: .6rem;
}

.tab-table .tab-items {
  width: 11.6rem;
  text-align: left;
}

.tab-table tfoot th,
.tab-table tfoot td {
  padding-block: .6rem;
  color: #aab4b1;
}

.tab-badges {
  display: flex;
  flex-wrap: wrap;
  gap: .25rem;
}

@media (min-width: 640px) {
  .tab-table {
    font-size: .95rem;
  }

  .tab-table th,
  .tab-table td {
    padding-inline: .8rem;
  }

  .tab-table .tab-player {
    --link-art: 4.4rem;
    --link-art-height: 3.4rem;
    --link-name: 1rem;
    --link-hero: .8rem;
    padding-left: 1rem;
  }

  .tab-table .tab-items {
    width: 17rem;
  }

  .tab-kda,
  .tab-value,
  .tab-pair,
  .tab-rate {
    width: 8.2rem;
  }
}
</style>
