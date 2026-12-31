<script setup>
import PlayerIdentity from '../../PlayerIdentity.vue'
import MatchCard from '../../profile/MatchCard.vue'
import { winKey } from '../../../lib/learn.js'

defineProps({
  wins: { type: Array, required: true },
  /** What picking a win does, see `MatchCard`. */
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])
</script>

<template>
  <ol class="grid gap-x-4 gap-y-8 sm:grid-cols-2">
    <li v-for="(win, index) in wins" :key="winKey(win)" class="flex min-w-0 scroll-mt-6 flex-col" :class="index === 0 && 'sm:col-span-2'">
      <PlayerIdentity :player="win.player" />
      <!-- Room for the hero art that rises above the card. -->
      <MatchCard :match="win.match" :featured="index === 0" :action="actionFor(win)" class="mt-9 flex-1" @select="$emit('select', win)" />
    </li>
  </ol>
</template>
