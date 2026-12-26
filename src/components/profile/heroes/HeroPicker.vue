<script setup>
import { computed, ref } from 'vue'
import HeroFrame from '../../ui/HeroFrame.vue'
import StreakBadge from '../StreakBadge.vue'
import { gamesText, heroName, percent, upToTwoDecimals } from '../../../lib/profile.js'

const props = defineProps({
  heroes: { type: Array, required: true },
  byGames: { type: Boolean, default: false },
})
const picked = ref(0)
const shown = computed(() => props.heroes[picked.value] || props.heroes[0])
</script>

<template>
  <div>
    <div class="hero-feature">
      <HeroFrame :hero="shown.hero" />
      <div class="hero-feature-text">
        <h3 class="display-font truncate text-[1.7rem] leading-tight text-white">{{ heroName(shown.hero) }}</h3>
        <p class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[.85rem] tabular-nums">
          <b class="text-[1.15rem]">{{ byGames ? gamesText(shown.games) : percent(shown.winRate) }}</b>
          <span v-if="byGames">{{ percent(shown.winRate) }}<span class="sr-only"> win rate</span></span>
          <span v-else>{{ shown.wins }}–{{ shown.losses }}</span>
          <span v-if="shown.kda != null">{{ upToTwoDecimals(shown.kda) }} KDA</span>
          <StreakBadge :streak="shown.currentStreak" />
        </p>
      </div>
    </div>
    <div v-if="heroes.length > 1" class="mt-2 grid grid-cols-5 gap-1.5">
      <button
        v-for="(entry, index) in heroes"
        :key="entry.hero.id"
        type="button"
        class="hero-thumb"
        :aria-pressed="entry === shown"
        :aria-label="`Show ${heroName(entry.hero)}`"
        @click="picked = index"
      >
        <HeroFrame :hero="entry.hero" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.hero-feature {
  --frame-base: 12.5rem;
  position: relative;
}

/* Darkens the art behind the text, following the frame's slanted lower edge. */
.hero-feature::after {
  content: '';
  position: absolute;
  inset: 45% 0 0;
  background: linear-gradient(transparent, rgba(12, 10, 18, .7));
  clip-path: polygon(0 0, 100% 0, 100% 85.5%, 0 100%);
}

.hero-feature-text {
  position: absolute;
  z-index: 1;
  right: .8rem;
  bottom: 1.3rem;
  left: 1rem;
  text-shadow: 0 2px 10px #000, 0 0 3px #000;
}

@media (min-width: 1100px) {
  .hero-feature {
    --frame-base: 15rem;
  }
}

.hero-thumb {
  --frame-base: 3.6rem;
  min-width: 0;
  min-height: 62px;
  border: 2px solid transparent;
  border-radius: .2rem .6rem;
  opacity: .72;
  transition: opacity .2s, border-color .2s;
}

.hero-thumb[aria-pressed='true'],
.hero-thumb:active {
  border-color: var(--accent-bright);
  opacity: 1;
}

.hero-thumb:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}
</style>
