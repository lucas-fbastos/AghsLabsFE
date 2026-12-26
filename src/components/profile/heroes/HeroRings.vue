<script setup>
import { computed } from 'vue'
import HeroRing from '../../comparison/HeroRing.vue'
import StreakBadge from '../StreakBadge.vue'
import { gamesText, heroName } from '../../../lib/profile.js'

const props = defineProps({
  heroes: { type: Array, required: true },
  byGames: { type: Boolean, default: false },
})
const rings = computed(() => props.heroes.map(entry => ({
  entry,
  ring: { heroName: heroName(entry.hero), heroImage: entry.hero.image, winRate: entry.winRate, games: entry.games },
})))
</script>

<template>
  <ul class="hero-rings v-panel">
    <li v-for="{ entry, ring } in rings" :key="entry.hero.id" class="relative min-w-0">
      <span v-if="!ring.heroImage" class="display-font absolute inset-x-0 top-4 text-center text-2xl text-white/60" aria-hidden="true">?</span>
      <HeroRing :hero="ring">
        <p class="text-[.7rem] leading-snug whitespace-nowrap tabular-nums" :class="byGames ? 'font-bold text-[#f1f1eb]' : 'muted'">
          {{ byGames ? gamesText(entry.games) : `${entry.wins}–${entry.losses}` }}
        </p>
        <StreakBadge :streak="entry.currentStreak" class="hero-rings-streak" />
      </HeroRing>
    </li>
  </ul>
</template>

<style scoped>
.hero-rings {
  display: flex;
  justify-content: center;
  padding: 1rem .25rem;
}

.hero-rings > li {
  flex: 0 0 20%;
  padding: 0 .075rem;
}

/* Long names wrap here instead of being cut. */
.hero-rings :deep(.hero-ring-name) {
  overflow: visible;
  font-size: .6875rem;
  letter-spacing: -.02em;
  line-height: 1.15;
  overflow-wrap: break-word;
  text-overflow: clip;
  white-space: normal;
}

.hero-rings .hero-rings-streak {
  margin-top: .25rem;
  padding: 0 .35rem;
}
</style>
