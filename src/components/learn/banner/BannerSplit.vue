<script setup>
import { ArrowRight } from '@lucide/vue'
import HeroArt from '../../ui/HeroArt.vue'
import { ROLES } from '../../../lib/learn.js'

defineProps({ cta: { type: String, required: true } })
</script>

<template>
  <div class="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
    <div class="text-center lg:text-left">
      <p class="eyebrow">Your learn path</p>
      <h1 class="display-font mt-4 text-[clamp(2.3rem,5vw,4.2rem)] leading-[1.04] tracking-[-.03em] text-[#f6f1e5] [text-shadow:0_4px_30px_#000]">
        <span class="block text-balance">Enhance your skills.</span> <span class="block text-balance text-[var(--accent)]">Understand the meta game.</span>
      </h1>
      <p class="mx-auto mt-4 max-w-xl text-base leading-7 text-[#d9ddd4] [text-shadow:0_2px_12px_#000] lg:mx-0">
        Pick a hero or a role and learn how to play it. Not sure what suits you? Three quick questions will tell you.
      </p>
      <RouterLink to="/learn" class="primary-button mt-7 w-full sm:w-auto sm:px-10">{{ cta }} <ArrowRight :size="18" aria-hidden="true" /></RouterLink>
    </div>
    <div class="role-fan" aria-hidden="true">
      <div v-for="(role, index) in ROLES" :key="role.key" class="role-fan-card" :style="{ '--turn': index - 2, '--drop': Math.abs(index - 2) }">
        <HeroArt :hero="role.heroes[0]" />
        <b class="display-font">{{ role.position }}</b>
      </div>
    </div>
  </div>
</template>

<style scoped>
.role-fan {
  position: relative;
  height: clamp(10.5rem, 48vw, 21rem);
  max-width: 100%;
}

.role-fan-card {
  position: absolute;
  bottom: 8%;
  left: 50%;
  width: clamp(5.8rem, 27vw, 11.5rem);
  aspect-ratio: 5 / 7;
  overflow: hidden;
  border: 2px solid rgba(234, 115, 255, .65);
  border-radius: .3rem .9rem;
  background: linear-gradient(170deg, #6b2788, #130e1c 75%);
  box-shadow: 0 12px 30px rgba(0, 0, 0, .6);
  transform: translateX(-50%) translate(calc(var(--turn) * 52%), calc(var(--drop) * var(--drop) * 4%)) rotate(calc(var(--turn) * 8deg));
}

.role-fan-card b {
  position: absolute;
  bottom: .3rem;
  left: .6rem;
  font-size: 1.9rem;
  line-height: 1;
  color: #fff;
  text-shadow: 0 2px 8px #000;
}

@media (min-width: 1024px) {
  .role-fan-card {
    width: 10.5rem;
  }
}
</style>
