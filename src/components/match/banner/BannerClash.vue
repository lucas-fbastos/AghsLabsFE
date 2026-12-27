<script setup>
import { computed } from 'vue'
import HeroFrame from '../../ui/HeroFrame.vue'
import MatchFacts from '../MatchFacts.vue'
import TeamScore from '../TeamScore.vue'
import WinnerTitle from '../WinnerTitle.vue'

const props = defineProps({
  match: { type: Object, required: true },
  teams: { type: Array, required: true },
})
const others = computed(() => props.teams[0].players.filter(player => player.hero && player.playerSlot !== props.teams[0].star?.playerSlot))
</script>

<template>
  <section aria-label="Match result">
    <div class="clash">
      <div class="clash-winner" :style="{ '--side': teams[0].side.color }">
        <div class="clash-others">
          <HeroFrame v-for="player in others" :key="player.playerSlot" :hero="player.hero" class="clash-other" />
        </div>
        <HeroFrame v-if="teams[0].star?.hero" :hero="teams[0].star.hero" class="clash-star" />
        <div class="clash-winner-text">
          <TeamScore :team="teams[0]" class="text-7xl sm:text-8xl" />
          <WinnerTitle :team="teams[0]" class="mt-1" />
        </div>
      </div>
      <div class="clash-loser" :style="{ '--side': teams[1].side.color }">
        <div class="clash-loser-text">
          <TeamScore :team="teams[1]" class="text-4xl lg:text-6xl" />
          <p class="clash-loser-name" :class="teams[1].side.class">{{ teams[1].title }}</p>
        </div>
        <div class="clash-losers">
          <HeroFrame v-for="player in teams[1].players" :key="player.playerSlot" :hero="player.hero" class="min-w-0" />
        </div>
      </div>
    </div>
    <MatchFacts :match="match" class="mt-3 px-1" />
  </section>
</template>

<style scoped>
.clash {
  display: grid;
  --slant: 2.2rem;
}

.clash-winner {
  position: relative;
  min-height: 18.5rem;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(135deg, color-mix(in srgb, var(--side) 48%, #0c0a12), color-mix(in srgb, var(--side) 12%, #0c0a12) 75%);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--slant)), 0 100%);
}

/* The row of teammates fades out where the star stands in front of them. */
.clash-others {
  position: absolute;
  inset: .4rem 0 auto;
  z-index: -2;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  opacity: .8;
}

.clash-other {
  height: 5.6rem;
  margin: 0 -14%;
}

.clash-winner :deep(.hero-frame-back) {
  display: none;
}

.clash-other :deep(.hero-frame-art),
.clash-star :deep(.hero-frame-art) {
  -webkit-mask: linear-gradient(#000 60%, transparent);
  mask: linear-gradient(#000 60%, transparent);
}

.clash-star {
  position: absolute;
  z-index: -1;
  right: -14%;
  bottom: 0;
  height: 13.2rem;
  aspect-ratio: 1.6;
}

.clash-winner-text {
  display: flex;
  min-height: 18.5rem;
  flex-direction: column;
  justify-content: flex-end;
  max-width: 82%;
  padding: 1rem 1rem 2.6rem;
}

.clash-winner-text > :first-child {
  text-shadow: 0 2px 18px #0c0a12;
}

.clash-loser {
  display: grid;
  gap: .5rem;
  margin-top: calc(var(--slant) * -1 + 5px);
  padding: 2.7rem 1rem .9rem;
  background: linear-gradient(315deg, color-mix(in srgb, var(--side) 30%, #0c0a12), #100e16 70%);
  clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
}

.clash-loser-text {
  display: flex;
  align-items: center;
  gap: .8rem;
}

.clash-loser-name {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 1.4rem;
  line-height: 1.05;
}

.clash-losers {
  --frame-base: 3.2rem;
  --frame-accent: var(--side);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: .3rem;
  filter: grayscale(.75) brightness(.8);
}

@media (min-width: 640px) {
  .clash-winner,
  .clash-winner-text {
    min-height: 23rem;
  }

  .clash-other {
    height: 9rem;
  }

  .clash-star {
    right: 0;
    height: 20rem;
  }

  .clash-winner-text {
    max-width: 58%;
    padding: 1.5rem 1.5rem 3rem;
  }

  .clash-losers {
    --frame-base: 5rem;
  }
}

@media (min-width: 1024px) {
  .clash {
    --slant: 5rem;
    grid-template-columns: 66fr 34fr;
  }

  .clash-winner {
    clip-path: polygon(0 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
  }

  .clash-star {
    right: 3%;
  }

  .clash-winner-text {
    padding-bottom: 1.5rem;
  }

  .clash-loser {
    align-content: space-between;
    margin-top: 0;
    margin-left: calc(var(--slant) * -1 + 6px);
    padding: 1.5rem 1.5rem 1.5rem calc(var(--slant) + 1rem);
    clip-path: polygon(var(--slant) 0, 100% 0, 100% 100%, 0 100%);
  }

  .clash-loser-text {
    flex-direction: column;
    align-items: flex-end;
    gap: .3rem;
    text-align: right;
  }

  .clash-loser-name {
    font-size: 2.1rem;
  }

  .clash-losers {
    margin-left: -3rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .clash-star,
  .clash-other {
    animation: charge .65s .15s cubic-bezier(.22, 1, .36, 1) backwards;
  }

  .clash-loser {
    animation: charge-back .55s cubic-bezier(.22, 1, .36, 1) backwards;
  }
}

@keyframes charge {
  from { opacity: 0; transform: translateX(-60px); }
}

@keyframes charge-back {
  from { opacity: 0; transform: translateX(60px); }
}
</style>
