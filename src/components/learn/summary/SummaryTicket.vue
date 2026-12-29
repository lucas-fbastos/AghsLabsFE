<script setup>
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'

defineProps({
  choice: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <div class="ticket">
      <div class="ticket-art" aria-hidden="true"><HeroArt :hero="choice.hero" /></div>
      <h1 class="min-w-0 flex-1 py-4">
        <span class="block text-xs font-semibold text-[#d9c8df]">You’re learning{{ ' ' }}</span>
        <span class="mt-1 block text-[clamp(1.5rem,8vw,1.875rem)] break-words sm:text-4xl"><ShinyText>{{ choice.name }}</ShinyText></span>
        <span class="mt-0.5 block text-xs text-[#d9c8df]">{{ choice.kind }}</span>
      </h1>
      <button type="button" class="ticket-stub" :disabled="busy" @click="$emit('stop')"><span class="block text-sm leading-tight font-bold">Stop<br>learning</span></button>
    </div>
    <p class="mt-4 text-center text-sm leading-6 muted">Your choice is saved. See how the pros win below.</p>
  </div>
</template>

<style scoped>
.ticket {
  display: flex;
  align-items: stretch;
  gap: .85rem;
  overflow: hidden;
  border: 2px solid var(--accent-border);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(100deg, #4a1a60, #17101f 65%);
}

.ticket-art {
  flex: 0 0 clamp(5.5rem, 28%, 12rem);
  min-height: 7rem;
  -webkit-mask: linear-gradient(90deg, #000 75%, transparent);
  mask: linear-gradient(90deg, #000 75%, transparent);
}

.ticket-stub {
  flex: none;
  padding-inline: .9rem;
  border-left: 2px dashed var(--accent-border);
  color: var(--accent-bright);
}

.ticket-stub:hover {
  background: var(--accent-soft);
}

.ticket-stub:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -5px;
}
</style>
