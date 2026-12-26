<script setup>
import { computed } from 'vue'
import { imageUrl, itemIconUrl } from '../../../lib/dota.js'
import { clock, leader } from '../../../lib/comparison.js'
import CollapsePanel from '../../ui/CollapsePanel.vue'
import IconReel from '../../ui/IconReel.vue'

const props = defineProps({ comparison: { type: Object, required: true }, leftName: String, rightName: String })
const CONSUMABLES = new Set(['tango', 'tango_single', 'flask', 'clarity', 'enchanted_mango', 'faerie_fire', 'tpscroll', 'ward_observer', 'ward_sentry', 'ward_dispenser', 'smoke_of_deceit', 'dust', 'blood_grenade', 'branches'])
const itemName = key => key.replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase())
const builds = computed(() => [
  { side: 'left', name: props.leftName, items: props.comparison.itemComparison.leftFinalItems },
  { side: 'right', name: props.rightName, items: props.comparison.itemComparison.rightFinalItems },
].map(build => ({
  ...build,
  entries: build.items.filter(Boolean).map((item, index) => ({ key: `${item.slot ?? index}`, name: item.name || 'Unknown item', image: imageUrl(item.image) })),
})))

const timings = computed(() => (props.comparison.itemComparison.purchaseTimings || [])
  .filter(({ itemKey }) => itemKey && !itemKey.startsWith('recipe') && !CONSUMABLES.has(itemKey))
  .map(timing => ({ key: timing.itemKey, name: itemName(timing.itemKey), image: itemIconUrl(timing.itemKey), left: timing.leftTimeSeconds, right: timing.rightTimeSeconds })))
const byTime = (a, b) => Math.min(a.left ?? Infinity, a.right ?? Infinity) - Math.min(b.left ?? Infinity, b.right ?? Infinity)
const shared = computed(() => timings.value
  .filter(({ left, right }) => left != null && right != null)
  .map(timing => ({ ...timing, leader: leader(timing.left, timing.right, true) }))
  .sort(byTime))
const solo = computed(() => builds.value.map(({ side, name }) => {
  const other = side === 'left' ? 'right' : 'left'
  return { side, name, entries: timings.value.filter(item => item[side] != null && item[other] == null).sort(byTime).map(item => ({ ...item, name: `${item.name}, ${clock(item[side])}` })) }
}).filter(group => group.entries.length))
// Only meaningful when both players have purchase data at all.
const bothTimed = computed(() => timings.value.some(item => item.left != null) && timings.value.some(item => item.right != null))
</script>

<template>
  <div>
    <div class="grid grid-cols-2 gap-4">
      <div v-for="build in builds" :key="build.side" class="border-t-2 pt-3" :style="{ borderColor: `var(--player-${build.side})` }"><IconReel :entries="build.entries" :label="`${build.name} final items`" /></div>
    </div>
    <template v-if="bothTimed">
      <ul v-if="shared.length" class="mt-2 grid gap-1.5" aria-label="Purchase times for shared items">
        <li v-for="item in shared" :key="item.key" class="grid grid-cols-[1fr_minmax(0,9rem)_1fr] items-center gap-2 rounded-lg bg-white/[.03] px-3 py-1.5 tabular-nums">
          <span class="text-sm font-bold" :class="item.leader === 'right' ? 'muted' : 'text-[var(--player-left)]'">{{ clock(item.left) }}</span>
          <span class="flex min-w-0 items-center justify-center gap-2 text-xs"><img :src="item.image" alt="" class="h-7 w-9 shrink-0 rounded object-cover" loading="lazy" /><span class="truncate">{{ item.name }}</span></span>
          <span class="text-right text-sm font-bold" :class="item.leader === 'left' ? 'muted' : 'text-[var(--player-right)]'">{{ clock(item.right) }}</span>
        </li>
      </ul>
      <CollapsePanel v-if="solo.length" title="Bought by one player" class="mt-2">
        <div class="grid grid-cols-2 gap-4">
          <div v-for="group in solo" :key="group.side" :class="group.side === 'right' && 'col-start-2'"><IconReel :entries="group.entries" :label="`Only ${group.name}`" /></div>
        </div>
      </CollapsePanel>
    </template>
  </div>
</template>
