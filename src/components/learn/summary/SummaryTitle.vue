<script setup>
import ShinyText from '../../ui/ShinyText.vue'
import StopButton from './StopButton.vue'

defineProps({
  choice: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])
</script>

<template>
  <div class="flex items-end justify-between gap-4 border-b-2 border-[var(--accent-border)] pb-1.5">
    <h1 class="min-w-0">
      <span class="block text-xs font-semibold text-[#d9c8df]">You’re learning · {{ choice.kind }}{{ ' ' }}</span>
      <span class="block text-[2.1rem] leading-none sm:text-5xl"><ShinyText>{{ choice.name }}</ShinyText></span>
    </h1>
    <StopButton :name="choice.name" :busy="busy" @click="$emit('stop')" />
  </div>
</template>
