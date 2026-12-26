<script setup>
defineProps({
  icon: { type: [Object, Function], required: true },
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <div class="flex min-w-0 items-center gap-1.5">
    <component :is="icon" :size="compact ? 13 : 17" class="shrink-0" :style="{ color: 'var(--stat-accent, #58a6ff)' }" aria-hidden="true" />
    <p class="min-w-0 leading-tight">
      <span class="block truncate font-bold text-[#f1f1eb]" :class="compact ? 'text-xs' : 'text-sm sm:text-base'"><slot>{{ value }}</slot></span>
      <span class="block truncate text-[.65rem] muted" :class="compact && 'sr-only'">{{ label }}</span>
    </p>
  </div>
</template>
