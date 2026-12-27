<script setup>
// Best-in-match marks for values the scoreboard has no column for: healing and damage taken.
import { compact } from '../../../lib/dota.js'
import { badgesOf } from '../../../lib/match.js'

defineProps({ player: { type: Object, required: true } })
</script>

<template>
  <span v-for="mark in badgesOf(player)" :key="mark.label" class="best-badge">
    <component :is="mark.icon" :size="12" aria-hidden="true" />{{ mark.label }} {{ compact(mark.value) }}
  </span>
</template>

<style scoped>
.best-badge {
  display: inline-flex;
  align-items: center;
  gap: .25rem;
  padding: .1rem .45rem;
  border-radius: 99px;
  background: rgba(245, 200, 76, .15);
  box-shadow: inset 0 0 0 1px rgba(245, 200, 76, .5);
  color: #f5c84c;
  font-size: .7rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
}
</style>
