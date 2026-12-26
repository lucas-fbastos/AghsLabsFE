<script setup>
import { computed, ref, watch } from 'vue'
import { motion } from 'motion-v'
import { Heart } from '@lucide/vue'
import FormStrip from './FormStrip.vue'
import PlayerAvatar from './PlayerAvatar.vue'
import PlayerMeta from './PlayerMeta.vue'
import SteamLink from './SteamLink.vue'
import StreakBadge from './StreakBadge.vue'
import { displayName, heroCropUrl, number } from '../../lib/dota.js'
import { heroName, percent, rankName } from '../../lib/profile.js'

const props = defineProps({
  player: { type: Object, required: true },
  lifetime: { type: Object, default: null },
  hero: { type: Object, default: null },
  streak: { type: Object, default: null },
  form: { type: Object, default: null },
})
const rank = computed(() => rankName(props.player.rankTier))
const showStreak = computed(() => Boolean(props.streak?.highlight))
const art = computed(() => heroCropUrl(props.hero?.image))
const artFailed = ref(false)
watch(art, () => { artFailed.value = false })
</script>

<template>
  <motion.header
    class="player-card"
    :initial="{ opacity: 0, rotateY: -70, scale: 0.92, transformPerspective: 1100 }"
    :animate="{ opacity: 1, rotateY: 0, scale: 1, transformPerspective: 1100 }"
    :transition="{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }"
  >
    <div class="card-art" :class="{ 'card-art-bare': !art || artFailed }">
      <img v-if="art && !artFailed" :src="art" alt="" @error="artFailed = true" />
      <p v-if="rank" class="card-rank">
        <span v-if="player.leaderboardRank != null" class="display-font block text-[1.7rem]">#{{ player.leaderboardRank }}</span>
        <span class="text-xs font-bold">{{ rank }}</span>
      </p>
      <SteamLink :url="player.profileUrl" class="card-steam" />
      <p v-if="hero" class="card-caption">
        <Heart :size="12" aria-hidden="true" />{{ heroName(hero) }}<span class="sr-only"> is the most played hero</span>
      </p>
    </div>

    <div class="relative flex items-center gap-3">
      <PlayerAvatar :player="player" />
      <div class="min-w-0">
        <h1 class="display-font truncate text-2xl leading-tight text-white">{{ displayName(player) }}</h1>
        <PlayerMeta :player="player" class="mt-1" />
      </div>
    </div>

    <div v-if="showStreak || lifetime" class="card-power" :class="{ 'card-power-single': !showStreak || !lifetime }">
      <StreakBadge v-if="showStreak" :streak="streak" size="lg" class="card-streak" />
      <p v-if="lifetime" class="card-lifetime tabular-nums">
        <b class="text-[1.35rem]">{{ percent(lifetime.winRate) }}</b>
        <span>{{ number(lifetime.wins) }}–{{ number(lifetime.losses) }}</span>
        <span>all modes</span>
      </p>
    </div>

    <FormStrip v-if="form?.games" :form="form" class="mt-3" />
    <div class="card-sheen" aria-hidden="true"></div>
  </motion.header>
</template>

<style scoped>
.player-card {
  position: relative;
  isolation: isolate;
  padding: 0 .9rem .9rem;
  border-radius: .4rem 1.4rem;
  background: linear-gradient(150deg, #ea73ff, #5a1a72 35%, #2c1540 60%, #b04ed0);
}

/* The card's own gradient shows as a 2px foil border around this layer. */
.player-card::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 2px;
  border-radius: .3rem 1.3rem;
  background:
    repeating-linear-gradient(115deg, rgba(255, 255, 255, .035) 0 2px, transparent 2px 9px),
    radial-gradient(circle at 60% 22%, rgba(217, 70, 255, .62), transparent 62%),
    linear-gradient(170deg, #4a1a60, #130e1c 62%);
}

.card-art {
  position: relative;
  height: 13rem;
  margin: 0 -.9rem;
}

.card-art img {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: calc(100% + 1.4rem);
  object-fit: cover;
  object-position: center top;
  -webkit-mask: linear-gradient(#000 72%, transparent);
  mask: linear-gradient(#000 72%, transparent);
}

.card-art-bare {
  height: 5.5rem;
}

.card-rank {
  position: absolute;
  top: .9rem;
  left: 1rem;
  color: #fff;
  line-height: 1.1;
  text-shadow: 0 2px 10px #000, 0 0 3px #000;
}

.card-steam {
  position: absolute;
  top: .35rem;
  right: .35rem;
}

.card-caption {
  position: absolute;
  right: .9rem;
  bottom: .35rem;
  display: flex;
  align-items: center;
  gap: .3rem;
  color: #ecdff0;
  font-size: .72rem;
  text-shadow: 0 1px 6px #000;
}

.card-power {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 4px;
  margin-top: .85rem;
}

.card-streak,
.card-lifetime {
  min-height: 4.6rem;
  padding: .6rem .7rem;
}

.card-streak {
  gap: .55rem;
  background: linear-gradient(100deg, color-mix(in srgb, var(--result) 26%, #0c0812), rgba(8, 5, 12, .6));
  clip-path: polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%);
}

.card-lifetime {
  display: grid;
  align-content: center;
  margin-left: -8px;
  padding-left: 1.15rem;
  background: rgba(8, 5, 12, .55);
  clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%);
  color: #c9bfce;
  font-size: .72rem;
  line-height: 1.2;
}

.card-lifetime b {
  color: #edf0e9;
}

.card-power-single {
  grid-template-columns: minmax(0, 1fr);
}

.card-power-single > * {
  margin: 0;
  padding-left: .7rem;
  clip-path: none;
}

.card-sheen {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: .4rem 1.4rem;
  pointer-events: none;
}

.card-sheen::after {
  content: '';
  position: absolute;
  inset: -20% auto -20% -60%;
  width: 45%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .28), transparent);
  transform: skewX(-20deg);
}

@media (prefers-reduced-motion: no-preference) {
  .card-sheen::after {
    animation: sheen 1.1s .7s ease-in-out forwards;
  }
}

@keyframes sheen {
  to { left: 140%; }
}

/* Tablets: art on the left, identity on the right. */
@media (min-width: 640px) and (max-width: 1023px) {
  .player-card {
    display: grid;
    grid-template-rows: 1fr auto auto;
    grid-template-columns: 19rem minmax(0, 1fr);
    column-gap: 1.1rem;
    align-items: end;
    padding: 1rem 1rem 1rem 0;
  }

  .player-card > :not(.card-art, .card-sheen) {
    grid-column: 2;
  }

  /* Static, so the rank, link and caption sit in the corners of the whole card. */
  .card-art,
  .card-art-bare {
    position: static;
    grid-row: 1 / 4;
    align-self: stretch;
    height: auto;
    min-height: 16rem;
    margin: -1rem 0;
  }

  .card-art img {
    top: -1.4rem;
    width: 20rem;
    -webkit-mask: linear-gradient(90deg, #000 80%, transparent);
    mask: linear-gradient(90deg, #000 80%, transparent);
  }

  .card-caption {
    right: auto;
    bottom: .7rem;
    left: 1rem;
  }
}

@media (min-width: 1024px) {
  .card-art:not(.card-art-bare) {
    height: 18.5rem;
  }
}
</style>
