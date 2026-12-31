<script setup>
defineProps({
  name: { type: String, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
</script>

<template>
  <button type="button" class="stop" :disabled="busy" :aria-label="`Stop learning ${name}`">
    <span class="text-[.8rem] font-bold">Stop<span class="hidden sm:inline"> learning</span></span>
  </button>
</template>

<style scoped>
.stop {
  flex: none;
  min-height: 2.25rem;
  padding: 0 .85rem;
  border: 1px solid var(--accent-border);
  border-radius: .5rem;
  color: #d9c8df;
  transition: background-color .2s;
}

.stop:hover {
  background-color: var(--accent-soft);
}

.stop:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

/* Large enough to tap. */
@media (pointer: coarse) {
  .stop {
    min-height: 2.75rem;
  }
}

.stop:disabled {
  cursor: wait;
  opacity: .55;
}
</style>
