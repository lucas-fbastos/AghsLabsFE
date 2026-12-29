<script setup>
import {onMounted, onUnmounted, ref} from 'vue'
import LearnBanner from '../components/learn/LearnBanner.vue'
import MatchSearch from '../components/MatchSearch.vue'
import FeaturedProPlayers from '../components/FeaturedProPlayers.vue'
import {ArrowDown, Crosshair, Shield, Trophy} from '@lucide/vue'

const homeScene = ref(null)
let parallaxFrame = 0

function updateHeroParallax() {
  if (parallaxFrame) return
  parallaxFrame = requestAnimationFrame(() => {
    const scene = homeScene.value
    if (scene) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const offset = reducedMotion ? 0 : Math.min(window.scrollY * 0.34, 160)
      scene.style.setProperty('--hero-parallax-y', `${offset}px`)
    }
    parallaxFrame = 0
  })
}

onMounted(() => {
  window.addEventListener('scroll', updateHeroParallax, {passive: true})
  updateHeroParallax()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateHeroParallax)
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame)
})
</script>

<template>
  <main>
    <section ref="homeScene" class="home-scene relative flex min-h-[90svh] flex-col items-center justify-center overflow-hidden pt-26 pb-6">
      <LearnBanner class="site-container relative z-10" />
      <RouterLink to="/#find-match" class="relative z-10 mt-4 grid size-11 place-items-center text-[#e5ddc8]" aria-label="Go to match search">
        <ArrowDown :size="19"/>
      </RouterLink>
    </section>
    <section id="find-match" class="bg-[#151515] py-16 sm:py-20" aria-labelledby="find-match-title">
      <div class="site-container flex flex-col items-center text-center">
        <p class="eyebrow">The battlefield, decoded</p>
        <h2 id="find-match-title" class="display-font mt-3 text-[clamp(2.2rem,5vw,3.8rem)] leading-tight text-[#f6f1e5]">
          Every match has <span class="text-[#d946ff]">a story.</span></h2>
        <p class="mt-3 max-w-xl text-sm leading-7 text-[#d9ddd4] sm:text-base">Search any Dota 2 match to see the plays,
          players, and numbers behind the final throne.</p>
        <div class="mt-7 w-full max-w-190">
          <MatchSearch/>
        </div>
        <div
            class="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[.69rem] font-bold uppercase tracking-[.15em] text-[#d4ddd3] sm:gap-x-12">
          <span class="flex items-center gap-2"><Crosshair :size="16" class="text-[#d946ff]"/> Match breakdowns</span>
          <span class="flex items-center gap-2"><Shield :size="16" class="text-[#d946ff]"/> Hero builds</span>
          <span class="flex items-center gap-2"><Trophy :size="16" class="text-[#d946ff]"/> Performance picks</span></div>
      </div>
    </section>
    <FeaturedProPlayers />
    <section id="explore" class="relative border-t border-white/10 bg-[#151515] py-20">
      <div class="site-container">
        <div class="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div><p class="eyebrow">Beyond the scoreboard</p>
            <h2 class="display-font mt-2 text-3xl sm:text-4xl">Know more. Play better.</h2></div>
          <p class="max-w-md text-sm leading-7 muted">Go from a match ID to a clear view of every hero, item build, and
            standout performance.</p></div>
        <div class="grid gap-4 md:grid-cols-2">
          <RouterLink to="/heroes" class="panel group rounded-2xl p-7 transition hover:border-[#d946ff]/60">
            <Shield :size="25" class="mb-8 text-[#d946ff]"/>
            <p class="eyebrow">01 / Heroes</p>
            <h3 class="display-font mt-2 text-2xl">Explore the roster</h3>
            <p class="mt-3 text-sm leading-6 muted">Find heroes by name, role, and primary attribute.</p><span
              class="mt-8 inline-block text-sm text-[#d946ff] group-hover:translate-x-1 transition">View heroes →</span>
          </RouterLink>
          <RouterLink to="/players" class="panel group rounded-2xl p-7 transition hover:border-[#d946ff]/60">
            <Trophy :size="25" class="mb-8 text-[#d946ff]"/>
            <p class="eyebrow">02 / Players</p>
            <h3 class="display-font mt-2 text-2xl">Compare with a pro</h3>
            <p class="mt-3 text-sm leading-6 muted">Pair your recent matches with a professional player’s closest scenarios.</p><span
              class="mt-8 inline-block text-sm text-[#d946ff] group-hover:translate-x-1 transition">Compare players →</span>
          </RouterLink>
        </div>
      </div>
    </section>
    <footer class="border-t border-white/10 bg-[#151515] py-6">
      <div class="site-container flex flex-wrap justify-between gap-3 text-xs muted"><span>AGHS LABS · DOTA 2 Match Analysis</span>
      </div>
    </footer>
  </main>
</template>
