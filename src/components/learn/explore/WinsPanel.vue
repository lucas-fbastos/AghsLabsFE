<script setup>
import GroupMark from './GroupMark.vue'
import GroupToggle from './GroupToggle.vue'
import WinsFilters from './WinsFilters.vue'
import WinsSearch from './WinsSearch.vue'

/** Searches the pro wins by hero and pro, and narrows them down to one group. */
defineProps({
  /** Off when every win has the same hero. */
  withHeroes: { type: Boolean, required: true },
  hero: { type: Object, default: null },
  player: { type: Object, default: null },
  /** How many wins are loaded. */
  total: { type: Number, required: true },
  /** From `groupWins`; empty when not grouped. */
  groups: { type: Array, required: true },
})
/** The filters to change, as `{ hero }` or `{ player }`. */
defineEmits(['filter'])
const groupBy = defineModel('groupBy', { type: String, required: true })
/** The key of the group to show, or null for all wins. */
const chosen = defineModel('chosen', { type: String, default: null })
</script>

<template>
  <div class="wins-panel v-panel" role="search" aria-label="Pro wins">
    <div class="flex flex-wrap items-start gap-x-4 gap-y-2">
      <WinsSearch :with-heroes="withHeroes" class="min-w-0 flex-1 basis-64" @select="$emit('filter', $event)" />
      <GroupToggle v-if="total" v-model="groupBy" :with-heroes="withHeroes" />
    </div>
    <WinsFilters v-if="hero || player" :hero="hero" :player="player" @change="$emit('filter', $event)" />
    <div v-if="groups.length" class="wins-groups reel" role="group" aria-label="Show wins of">
      <button type="button" class="wins-group" :aria-pressed="chosen === null" @click="chosen = null">
        <span class="truncate">Everything</span><span class="wins-count">{{ total }}</span>
      </button>
      <button v-for="group in groups" :key="group.key" type="button" class="wins-group" :aria-pressed="chosen === group.key" @click="chosen = group.key">
        <GroupMark :group="group" />
        <span class="truncate">{{ group.label }}</span><span class="wins-count">{{ group.wins.length }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Above the cards, so the suggestions can cover them. */
.wins-panel {
  position: relative;
  z-index: 10;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: .75rem;
  padding: 1rem;
}

.wins-groups {
  display: flex;
  gap: .4rem;
  padding: 3px;
  overflow-x: auto;
}

.wins-group {
  display: flex;
  flex: none;
  max-width: 14rem;
  min-height: 2.75rem;
  align-items: center;
  gap: .6rem;
  padding: .3rem .75rem;
  border-radius: .5rem;
  color: #dfe4de;
  font-size: .875rem;
  font-weight: 700;
}

.wins-group:hover {
  background: rgba(255, 255, 255, .06);
}

.wins-group[aria-pressed='true'] {
  background: #3a1846;
  color: #fff;
}

.wins-group:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 1px;
}

.wins-count {
  color: #c5cec8;
  font-size: .75rem;
  font-variant-numeric: tabular-nums;
}
</style>
