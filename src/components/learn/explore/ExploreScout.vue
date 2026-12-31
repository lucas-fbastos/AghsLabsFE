<script setup>
import { computed, ref } from 'vue'
import WinsBoard from '../wins/WinsBoard.vue'
import GroupMark from './GroupMark.vue'

/** A side panel to search and choose a group, next to dense rows. */
const props = defineProps({
  wins: { type: Array, required: true },
  /** From `groupWins`; empty when not grouped. */
  groups: { type: Array, required: true },
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])

const chosen = ref(null)
const group = computed(() => props.groups.find(entry => entry.key === chosen.value))
const shown = computed(() => group.value?.wins || props.wins)
</script>

<template>
  <div class="scout">
    <div class="scout-panel v-panel">
      <slot name="search" />
      <slot name="filters" />
      <slot name="toggle" />
      <div v-if="groups.length" class="scout-groups reel" role="group" aria-label="Show wins of">
        <button type="button" class="scout-group" :aria-pressed="!group" @click="chosen = null">
          <span class="truncate">Everything</span><span class="scout-count">{{ wins.length }}</span>
        </button>
        <button v-for="entry in groups" :key="entry.key" type="button" class="scout-group" :aria-pressed="entry === group" @click="chosen = entry.key">
          <GroupMark :group="entry" />
          <span class="truncate">{{ entry.label }}</span><span class="scout-count">{{ entry.wins.length }}</span>
        </button>
      </div>
    </div>

    <div class="min-w-0">
      <WinsBoard v-if="shown.length" :wins="shown" :action-for="actionFor" class="mb-4" @select="$emit('select', $event)" />
      <slot name="more" />
    </div>
  </div>
</template>

<style scoped>
.scout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

/* Above the rows, so the suggestions can cover them. */
.scout-panel {
  z-index: 10;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  align-content: start;
  justify-items: start;
  gap: .75rem;
  padding: 1rem;
}

.scout-panel > * {
  max-width: 100%;
}

.scout-panel > :first-child,
.scout-groups {
  width: 100%;
}

.scout-groups {
  display: flex;
  gap: .4rem;
  padding: 3px;
  overflow-x: auto;
}

.scout-group {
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
  text-align: left;
}

.scout-group:hover {
  background: rgba(255, 255, 255, .06);
}

.scout-group[aria-pressed='true'] {
  background: #3a1846;
  color: #fff;
}

.scout-group:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 1px;
}

.scout-count {
  margin-left: auto;
  color: #c5cec8;
  font-size: .75rem;
  font-variant-numeric: tabular-nums;
}

@media (min-width: 1024px) {
  .scout {
    grid-template-columns: 16rem minmax(0, 1fr);
    align-items: start;
  }

  .scout-panel {
    position: sticky;
    top: 6rem;
  }

  .scout-groups {
    max-height: calc(100vh - 24rem);
    flex-direction: column;
    overflow: hidden auto;
  }

  .scout-group {
    max-width: none;
  }
}
</style>
