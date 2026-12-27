<script setup>
defineProps({
  /** `{ key, label, icon }` */
  options: { type: Array, required: true },
  label: { type: String, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <div class="stat-picker" role="group" :aria-label="label">
    <button v-for="option in options" :key="option.key" type="button" class="stat-option" :aria-pressed="option.key === model" @click="model = option.key">
      <component :is="option.icon" :size="15" aria-hidden="true" />{{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.stat-picker {
  display: flex;
  max-width: 26rem;
  gap: .3rem;
}

.stat-option {
  display: flex;
  flex: 1;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: .4rem;
  padding: 0 .6rem;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 99px;
  color: #aebbb4;
  font-size: .8rem;
  font-weight: 700;
  white-space: nowrap;
}

.stat-option[aria-pressed='true'],
.stat-option:active {
  border-color: var(--accent-border);
  background: var(--accent-soft);
  color: #f3b4ff;
}

.stat-option:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}
</style>
