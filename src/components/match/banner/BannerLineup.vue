<script setup>
import { computed } from 'vue'
import HeroFrame from '../../ui/HeroFrame.vue'
import LikeButton from '../LikeButton.vue'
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
  <section class="lineup v-panel" :style="{ '--side': teams[0].side.color }" aria-label="Match result">
    <div v-if="others.length || teams[0].star?.hero" class="lineup-stage">
      <HeroFrame v-for="(player, index) in others" :key="player.playerSlot" :hero="player.hero" class="lineup-hero" :class="`lineup-hero-${index + 1}`" />
      <HeroFrame v-if="teams[0].star?.hero" :hero="teams[0].star.hero" class="lineup-hero lineup-star" />
    </div>
    <div class="lineup-text">
      <WinnerTitle :team="teams[0]" />
      <div class="lineup-score">
        <TeamScore :team="teams[0]" class="text-6xl sm:text-7xl" />
        <span v-if="teams[0].score != null && teams[1].score != null" class="text-2xl text-white/35" aria-hidden="true">–</span>
        <TeamScore :team="teams[1]" class="text-4xl sm:text-5xl" />
        <p class="lineup-loser" :class="teams[1].side.class">{{ teams[1].title }}</p>
      </div>
      <MatchFacts :match="match" class="justify-center" />
    </div>
    <LikeButton :match-id="match.matchId" class="absolute top-2 right-2" />
  </section>
</template>

<style scoped>
.lineup {
  overflow: hidden;
  border-color: color-mix(in srgb, var(--side) 40%, transparent);
  background:
    radial-gradient(70% 55% at 50% 30%, color-mix(in srgb, var(--side) 38%, transparent), transparent),
    linear-gradient(180deg, color-mix(in srgb, var(--side) 14%, #0f0e15), #0c0a12 75%);
}

.lineup-stage {
  position: relative;
  max-width: 62rem;
  height: 12.5rem;
  margin: 0 auto;
}

.lineup-hero {
  position: absolute;
  bottom: 14%;
  left: var(--x);
  height: 58%;
  aspect-ratio: 1.6;
  translate: -50% 0;
}

.lineup-hero :deep(.hero-frame-back) {
  display: none;
}

.lineup-hero :deep(.hero-frame-art) {
  -webkit-mask: linear-gradient(#000 62%, transparent);
  mask: linear-gradient(#000 62%, transparent);
}

.lineup-hero-1 { --x: 27%; --from: -40px; --delay: .12s; bottom: 34%; }
.lineup-hero-2 { --x: 73%; --from: 40px; --delay: .12s; bottom: 34%; }
.lineup-hero-3 { --x: 15%; --from: -40px; --delay: .24s; }
.lineup-hero-4 { --x: 85%; --from: 40px; --delay: .24s; }

.lineup-star {
  --x: 50%;
  bottom: 0;
  height: 84%;
  filter: drop-shadow(0 0 22px color-mix(in srgb, var(--side) 55%, transparent));
}

.lineup-text {
  position: relative;
  display: grid;
  justify-items: center;
  gap: .8rem;
  padding: 1.1rem 1rem;
  text-align: center;
}

.lineup-stage + .lineup-text {
  margin-top: -1.6rem;
  padding-top: 0;
}

.lineup-score {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: .1rem .8rem;
}

.lineup-loser {
  overflow-wrap: anywhere;
  font-size: 1.35rem;
  line-height: 1.1;
}

@media (min-width: 640px) {
  .lineup-stage {
    height: 19rem;
  }

  .lineup-hero {
    height: 66%;
  }

  .lineup-star {
    height: 92%;
  }

  .lineup-text {
    padding-block: 1.6rem;
  }

  .lineup-stage + .lineup-text {
    margin-top: -2.4rem;
  }

  .lineup-loser {
    font-size: 1.8rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .lineup-hero {
    animation: step-in .6s var(--delay, .36s) cubic-bezier(.22, 1, .36, 1) backwards;
  }
}

@keyframes step-in {
  from { opacity: 0; transform: translate(var(--from, 0), 18px) scale(.94); }
}
</style>
