<script setup>
import { computed } from 'vue'
import { displayName } from '../../../lib/dota.js'
import HeroFrame from '../../ui/HeroFrame.vue'
import MatchFacts from '../MatchFacts.vue'
import TeamScore from '../TeamScore.vue'
import WinnerTitle from '../WinnerTitle.vue'

const props = defineProps({
  match: { type: Object, required: true },
  teams: { type: Array, required: true },
})
const heroes = computed(() => props.teams[0].players.filter(player => player.hero))
</script>

<template>
  <section aria-label="Match result" :style="{ '--side': teams[0].side.color }">
    <div v-if="heroes.length" class="strips">
      <div v-for="(player, index) in heroes" :key="player.playerSlot" class="strip" :style="{ '--index': index }">
        <HeroFrame :hero="player.hero" />
        <p class="strip-name truncate">{{ displayName(player) }}</p>
      </div>
    </div>
    <div class="score-bar v-panel">
      <WinnerTitle :team="teams[0]" class="min-w-0" />
      <TeamScore :team="teams[0]" class="text-6xl sm:text-7xl" />
      <TeamScore :team="teams[1]" class="score-bar-loser text-4xl sm:text-5xl" />
      <p class="score-bar-name" :class="teams[1].side.class">{{ teams[1].title }}</p>
    </div>
    <MatchFacts :match="match" class="mt-3 px-1" />
  </section>
</template>

<style scoped>
.strips {
  --lean: 1.1rem;
  display: flex;
  height: 13rem;
}

.strip {
  position: relative;
  flex: 1;
  margin-right: calc(var(--lean) * -1 + 4px);
  clip-path: polygon(var(--lean) 0, 100% 0, calc(100% - var(--lean)) 100%, 0 100%);
}

.strip:last-child {
  margin-right: 0;
}

.strip .hero-frame {
  --back: none;
  --art: none;
  --frame-accent: var(--side);
  height: 100%;
}

.strip-name {
  display: none;
}

.score-bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: .5rem .9rem;
  margin-top: 4px;
  padding: .8rem 1rem;
  border-color: color-mix(in srgb, var(--side) 40%, transparent);
}

.score-bar-loser {
  grid-column: 2;
  justify-self: end;
}

.score-bar-name {
  grid-row: 2;
  grid-column: 1;
  overflow-wrap: anywhere;
  font-size: 1.35rem;
  line-height: 1.1;
}

@media (min-width: 640px) {
  .strips {
    --lean: 2.6rem;
    height: 20rem;
  }

  .strip-name {
    position: absolute;
    right: calc(var(--lean) + .4rem);
    bottom: .7rem;
    left: .9rem;
    display: block;
    color: #fff;
    font-size: .85rem;
    font-weight: 700;
    text-shadow: 0 1px 6px #000, 0 0 2px #000;
  }
}

@media (min-width: 1024px) {
  .strips {
    height: 23rem;
  }

  .score-bar {
    grid-template-columns: minmax(0, 1.4fr) auto auto minmax(0, 1fr);
    gap: 2rem;
    padding: 1.1rem 1.6rem;
  }

  .score-bar-loser {
    grid-column: 3;
  }

  .score-bar-name {
    grid-row: 1;
    grid-column: 4;
    font-size: 1.9rem;
    text-align: right;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .strip {
    animation: drop .55s calc(var(--index) * 90ms) cubic-bezier(.22, 1, .36, 1) backwards;
  }

  .strip:nth-child(even) {
    --drop: 60px;
  }
}

@keyframes drop {
  from { opacity: 0; transform: translateY(var(--drop, -60px)); }
}
</style>
