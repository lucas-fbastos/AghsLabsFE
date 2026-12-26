<script setup>
defineProps({
  icon: { type: [Object, Function], required: true },
  title: { type: String, required: true },
  note: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-3.5 flex items-center gap-2.5">
    <component :is="icon" :size="22" class="shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
    <h2 class="display-font text-2xl leading-tight text-[#f4f1e7] sm:text-3xl">{{ title }}</h2>
    <span v-if="note" class="ml-auto text-xs muted">{{ note }}</span>
  </div>
</template>
