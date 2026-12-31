<script setup>
import { computed, ref } from 'vue'
import WinsSpotlight from '../wins/WinsSpotlight.vue'
import GroupMark from './GroupMark.vue'

/** One win at a time in the spotlight, with a tab per group. */
const props = defineProps({
  wins: { type: Array, required: true },
  /** From `groupWins`; empty when not grouped. */
  groups: { type: Array, required: true },
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])

const chosen = ref(null)
const group = computed(() => props.groups.find(entry => entry.key === chosen.value) || props.groups[0])
const shown = computed(() => group.value?.wins || props.wins)
</script>

<template>
  <div>
    <div class="shelf-controls">
      <div class="min-w-0 flex-1 basis-64"><slot name="search" /></div>
      <slot name="toggle" />
    </div>
    <slot name="filters" />

    <div v-if="groups.length" class="shelf-tabs reel" role="group" aria-label="Show wins of">
      <button v-for="entry in groups" :key="entry.key" type="button" class="shelf-tab" :aria-pressed="entry === group" @click="chosen = entry.key">
        <GroupMark :group="entry" />
        <span class="truncate">{{ entry.label }}</span>
        <span class="text-xs text-[#c5cec8] tabular-nums">{{ entry.wins.length }}</span>
      </button>
    </div>
    <WinsSpotlight v-if="shown.length" :wins="shown" :action-for="actionFor" class="mt-4" @select="$emit('select', $event)" />

    <div class="mt-4"><slot name="more" /></div>
  </div>
</template>

<style scoped>
.shelf-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: .25rem 1rem;
}

.shelf-tabs {
  display: flex;
  gap: .5rem;
  margin: .75rem -4px 0;
  padding: 4px;
  overflow-x: auto;
}

.shelf-tab {
  display: flex;
  flex: none;
  max-width: 14rem;
  min-height: 3rem;
  align-items: center;
  gap: .55rem;
  padding: .3rem .85rem .3rem .5rem;
  border: 2px solid rgba(255, 255, 255, .12);
  border-radius: .3rem .9rem;
  background: #15131d;
  color: #edf0e9;
  font-size: .875rem;
  font-weight: 700;
}

.shelf-tab[aria-pressed='true'] {
  border-color: var(--accent-bright);
  background: #2a1233;
}

.shelf-tab:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}
</style>
