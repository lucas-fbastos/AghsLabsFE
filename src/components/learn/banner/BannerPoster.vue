<script setup>
import { ArrowRight } from '@lucide/vue'
import HeroArt from '../../ui/HeroArt.vue'
import { ROLES } from '../../../lib/learn.js'

defineProps({ cta: { type: String, required: true } })
</script>

<template>
  <div class="poster">
    <h1 class="display-font relative z-10 text-[clamp(2.9rem,7.5vw,6.8rem)] leading-[.92] tracking-[-.04em] text-[#f6f1e5]">
      <span class="block">Enhance your skills.</span>
      <span class="mt-2 block text-[var(--accent)] sm:text-right">Understand the meta game.</span>
    </h1>
    <div class="poster-panels" aria-hidden="true">
      <div v-for="role in ROLES" :key="role.key"><HeroArt :hero="role.heroes[0]" /></div>
    </div>
    <div class="relative z-10 grid items-center gap-5 sm:grid-cols-[1fr_auto]">
      <p class="max-w-xl text-base leading-7 text-[#d9ddd4] [text-shadow:0_2px_12px_#000]">
        Pick a hero or a role and learn how to play it. Not sure what suits you? Three quick questions will tell you.
      </p>
      <RouterLink to="/learn" class="primary-button w-full sm:w-auto sm:px-10">{{ cta }} <ArrowRight :size="18" aria-hidden="true" /></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.poster {
  display: grid;
  gap: 1.25rem;
}

.poster h1 {
  text-shadow: 0 4px 24px #000, 0 0 4px rgba(0, 0, 0, .7);
}

.poster-panels {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: clamp(8rem, 32vw, 17rem);
}

.poster-panels > div {
  margin-inline: -4%;
  overflow: hidden;
  background: linear-gradient(180deg, #7b2f9b, #1b1026);
  clip-path: polygon(22% 0, 100% 0, 78% 100%, 0 100%);
}

.poster-panels > div:nth-child(even) {
  background: linear-gradient(180deg, #3a2150, #110c18);
}
</style>
