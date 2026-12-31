<script setup>
import { computed } from 'vue'
import { X } from '@lucide/vue'
import { displayName } from '../../../lib/dota.js'
import GroupMark from './GroupMark.vue'

const props = defineProps({
  hero: { type: Object, default: null },
  player: { type: Object, default: null },
})
/** Which filter to remove, as `{ hero: null }` or `{ player: null }`. */
defineEmits(['change'])
const chips = computed(() => [
  props.hero && { key: 'hero', label: props.hero.localizedName, group: { hero: props.hero } },
  props.player && { key: 'player', label: displayName(props.player), group: { player: props.player } },
].filter(Boolean))
</script>

<template>
  <ul class="flex min-w-0 flex-wrap gap-2" aria-label="Searching for">
    <li v-for="chip in chips" :key="chip.key" class="min-w-0">
      <button type="button" class="filter-chip" :aria-label="`Remove ${chip.label}`" @click="$emit('change', { [chip.key]: null })">
        <GroupMark :group="chip.group" />
        <span class="truncate">{{ chip.label }}</span>
        <X :size="16" class="shrink-0" aria-hidden="true" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.filter-chip {
  display: flex;
  max-width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: .5rem;
  padding: .3rem .8rem .3rem .5rem;
  border: 1px solid var(--accent-border);
  border-radius: .3rem .9rem;
  background: #2a1233;
  color: #fff;
  font-size: .875rem;
  font-weight: 700;
}

.filter-chip:hover {
  border-color: var(--accent-bright);
}

.filter-chip:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}
</style>
