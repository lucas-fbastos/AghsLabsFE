<script setup>
import { computed } from 'vue'
import { motion } from 'motion-v'
import { mvpKind, rankMvps } from '../../lib/mvp.js'
import { PANEL_REVEAL, SETTLED, revealTransition } from '../../lib/motion.js'
import MvpTile from './MvpTile.vue'

const props = defineProps({
  players: { type: Array, required: true },
  kind: { type: String, required: true, validator: value => ['core', 'support'].includes(value) },
})

// Third place appears first so the reveal builds up to the winner.
const DELAY = { 1: 0.4, 2: 0.2, 3: 0 }
const config = computed(() => mvpKind(props.kind))
const ranked = computed(() => rankMvps(props.players, props.kind))
</script>

<template>
  <section :style="{ '--frame-accent': config.accent, '--stat-accent': config.accent }" :aria-label="config.title">
    <h2 class="display-font mb-4 flex items-center gap-3 text-2xl sm:text-3xl">
      <component :is="config.icon" :size="24" :style="{ color: config.accent }" aria-hidden="true" />{{ config.title }}
    </h2>
    <ol class="podium">
      <motion.li
        v-for="(player, index) in ranked"
        :key="`${player.playerSlot}-${index}`"
        class="min-w-0"
        :class="`podium-${index + 1}`"
        :initial="PANEL_REVEAL"
        :while-in-view="SETTLED"
        :in-view-options="{ once: true }"
        :transition="revealTransition(DELAY[index + 1])"
      >
        <MvpTile :player="player" :rank="index + 1" :kind="kind" />
      </motion.li>
    </ol>
  </section>
</template>
