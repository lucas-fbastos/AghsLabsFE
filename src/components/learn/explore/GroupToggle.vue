<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** Off when every win has the same hero. */
  withHeroes: { type: Boolean, required: true },
})
const groupBy = defineModel({ type: String, required: true })
const options = computed(() => [
  { key: 'none', label: 'All' },
  ...(props.withHeroes ? [{ key: 'hero', label: 'By hero' }] : []),
  { key: 'player', label: 'By pro' },
])
</script>

<template>
  <div class="group-toggle" role="group" aria-label="Group wins">
    <button v-for="option in options" :key="option.key" type="button" :aria-pressed="groupBy === option.key" @click="groupBy = option.key">{{ option.label }}</button>
  </div>
</template>

<style scoped>
.group-toggle {
  display: inline-flex;
  padding: 3px;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: .75rem;
  background: #0f0c15;
}

.group-toggle button {
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: .55rem;
  color: #c5cec8;
  font-size: .85rem;
  font-weight: 700;
  white-space: nowrap;
}

.group-toggle button[aria-pressed='true'] {
  background: #3a1846;
  color: #fff;
}

.group-toggle button:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 1px;
}
</style>
