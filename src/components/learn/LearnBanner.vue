<script setup>
import { computed } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { useSession } from '../../composables/useSession.js'

const { isSignedIn } = useSession()
const cta = computed(() => isSignedIn.value ? 'Continue learning' : 'Start learning')
</script>

<template>
  <div>
    <div class="hero-content-glass px-5 py-10 text-center sm:px-12 sm:py-14">
      <p class="eyebrow">Your learn path</p>
      <h1 class="display-font mx-auto mt-4 max-w-4xl text-[clamp(2.4rem,7vw,5.2rem)] leading-[1.02] tracking-[-.03em] text-[#f6f1e5] [text-shadow:0_4px_30px_rgba(0,0,0,.8)]">
        <span class="block text-balance">Enhance your skills.</span> <span class="block text-balance text-[var(--accent)]">Understand the meta game.</span>
      </h1>
      <p class="mx-auto mt-5 max-w-xl text-base leading-7 text-[#d9ddd4] [text-shadow:0_2px_12px_#000]">
        Pick a hero or a role and learn how to play it. Not sure what suits you? Three quick questions will tell you.
      </p>
      <RouterLink to="/learn" class="primary-button mt-8 w-full sm:w-auto sm:px-10">{{ cta }} <ArrowRight :size="18" aria-hidden="true" /></RouterLink>
    </div>
  </div>
</template>
