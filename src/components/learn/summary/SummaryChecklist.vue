<script setup>
import { ArrowDown, Check, Lock } from '@lucide/vue'
import HeroPortrait from '../../HeroPortrait.vue'
import ShinyText from '../../ui/ShinyText.vue'

defineProps({
  choice: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])

const LOCKED = ['Track your progress']
</script>

<template>
  <div class="mx-auto max-w-xl">
    <h1>
      <span class="block text-base font-semibold text-white">You’re learning{{ ' ' }}</span>
      <span class="mt-1 block text-5xl sm:text-6xl"><ShinyText>{{ choice.name }}</ShinyText></span>
    </h1>
    <ol class="mt-6 grid gap-2.5">
      <li class="v-panel flex items-center gap-3 !border-[var(--accent-bright)] p-3">
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[#08000b]"><Check :size="18" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-bold text-white">Choose what to learn</span>
          <span class="block text-xs leading-5 text-[#c5cec8]">{{ choice.name }}, {{ choice.kind.toLowerCase() }}</span>
        </span>
        <HeroPortrait :hero="choice.hero" aria-hidden="true" />
      </li>
      <li class="v-panel flex items-center gap-3 p-3">
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-bright)]"><ArrowDown :size="18" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-bold text-white">Follow your learn path</span>
          <span class="block text-xs leading-5 text-[#c5cec8]">See how the pros win below</span>
        </span>
      </li>
      <li v-for="step in LOCKED" :key="step" class="v-panel flex items-center gap-3 border-dashed p-3">
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-white/8 text-[#aab4b1]"><Lock :size="15" aria-hidden="true" /></span>
        <span class="flex-1 text-sm font-semibold text-[#c5cec8]">{{ step }}</span>
        <span class="text-xs muted">Coming soon</span>
      </li>
    </ol>
    <button type="button" class="ghost-button mt-5 w-full justify-center" :disabled="busy" @click="$emit('stop')">Stop learning</button>
  </div>
</template>
