<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Crown } from '@lucide/vue'
import { displayName } from '../../lib/dota.js'
import { mvpStats } from '../../lib/mvp.js'
import HeroFrame from '../ui/HeroFrame.vue'
import StatIcon from '../ui/StatIcon.vue'

// Image size relative to first place.
const RANK_SCALE = { 1: 1, 2: 0.7, 3: 0.55 }

const props = defineProps({
  player: { type: Object, required: true },
  rank: { type: Number, required: true },
  kind: { type: String, required: true },
})
const first = computed(() => props.rank === 1)
const stats = computed(() => mvpStats(props.player, props.kind))
</script>

<template>
  <component
    :is="player.accountId ? RouterLink : 'div'"
    :to="player.accountId ? `/players/${player.accountId}` : undefined"
    class="mvp-tile block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    :class="first && 'mvp-tile-first'"
  >
    <div class="relative">
      <HeroFrame :hero="player.hero" :scale="RANK_SCALE[rank]" />
      <span class="mvp-rank display-font" :class="first ? 'text-5xl sm:text-6xl' : 'text-3xl'">
        <Crown v-if="first" :size="26" aria-hidden="true" /><span class="sr-only">Rank </span>{{ rank }}
      </span>
    </div>
    <div class="relative mt-2 min-w-0 px-1">
      <p class="truncate font-bold text-[#f4f1e7]" :class="first ? 'text-xl sm:text-2xl' : 'text-sm'">{{ displayName(player) }}</p>
      <p class="truncate muted" :class="first ? 'text-sm' : 'text-xs'">{{ player.hero?.localizedName || 'Unknown hero' }}</p>
      <div class="mt-2 flex flex-wrap" :class="first ? 'gap-x-5 gap-y-2' : 'gap-x-3 gap-y-1'">
        <StatIcon v-for="stat in stats" :key="stat.label" v-bind="stat" :compact="!first" />
      </div>
    </div>
  </component>
</template>
