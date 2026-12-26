<script setup>
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { Swords, UserRound } from '@lucide/vue'
import { displayName, imageUrl } from '../../lib/dota.js'
import { SETTLED, revealTransition } from '../../lib/motion.js'

const props = defineProps({
  left: { type: Object, required: true },
  right: { type: Object, required: true },
})
const sides = computed(() => [
  { side: 'left', player: props.left, from: { opacity: 0, x: -40 } },
  { side: 'right', player: props.right, from: { opacity: 0, x: 40 } },
])

// Touch screens have no hover, and `:active` is unreliable there, so presses are tracked.
const pressed = ref('')
</script>

<template>
  <header class="versus-header relative grid grid-cols-2">
    <h1 class="sr-only">{{ displayName(left) }} versus {{ displayName(right) }}</h1>
    <motion.div
      v-for="{ side, player, from } in sides"
      :key="side"
      class="versus-side flex min-w-0 flex-col items-center gap-3 px-3 py-6 text-center sm:px-8 sm:py-8"
      :class="[`versus-side-${side}`, pressed === side && 'versus-side-pressed', side === 'left' ? 'sm:flex-row sm:text-left' : 'sm:flex-row-reverse sm:text-right']"
      :initial="from"
      :animate="SETTLED"
      :transition="revealTransition()"
    >
      <!-- Same destination as the name link, so it is skipped by keyboard and screen readers. -->
      <RouterLink :to="`/players/${player.accountId}`" @pointerdown="pressed = side" @pointerup="pressed = ''" @pointercancel="pressed = ''" @pointerleave="pressed = ''" class="versus-link shrink-0" tabindex="-1" aria-hidden="true">
        <img v-if="imageUrl(player.avatarFull)" :src="imageUrl(player.avatarFull)" alt="" class="versus-avatar size-20 object-cover sm:size-28" />
        <span v-else class="versus-avatar grid size-20 place-items-center bg-white/5 sm:size-28"><UserRound :size="32" /></span>
      </RouterLink>
      <div class="w-full min-w-0 sm:w-auto">
        <RouterLink :to="`/players/${player.accountId}`" @pointerdown="pressed = side" @pointerup="pressed = ''" @pointercancel="pressed = ''" @pointerleave="pressed = ''" class="versus-link versus-name display-font block truncate text-xl sm:text-3xl">{{ displayName(player) }}</RouterLink>
        <p class="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs muted" :class="side === 'left' ? 'sm:justify-start' : 'sm:justify-end'">
          <span v-if="player.pro" class="comparison-pill">Pro</span>
          <span v-if="player.teamName" class="max-w-full truncate">{{ player.teamName }}</span>
          <span v-if="player.leaderboardRank != null">#{{ player.leaderboardRank }}</span>
        </p>
      </div>
    </motion.div>
    <span class="absolute top-16 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full border border-white/25 bg-[#0c0a12] text-white sm:top-1/2 sm:size-14" aria-hidden="true"><Swords :size="22" /></span>
  </header>
</template>
