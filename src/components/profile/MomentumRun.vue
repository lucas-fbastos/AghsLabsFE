<script setup>
import { computed, ref, useId, watch } from 'vue'
import FormDelta from './FormDelta.vue'
import ResultMark from './ResultMark.vue'
import StreakBadge from './StreakBadge.vue'
import { imageUrl, shortDate } from '../../lib/dota.js'
import { heroName, resultOf } from '../../lib/profile.js'

const props = defineProps({
  matches: { type: Array, required: true },
  form: { type: Object, default: null },
  streak: { type: Object, default: null },
  selected: { type: Number, default: null },
})
defineEmits(['select'])

const HEIGHT = 148
const LEVEL = { WIN: 34, LOSS: 114 }
const levelOf = result => LEVEL[result] ?? HEIGHT / 2
const gradientId = `run-${useId()}`
const path = computed(() => `M${props.matches.map((match, index) => `${index + 0.5} ${levelOf(match.result)}`).join('L')}`)
const label = match => `${[resultOf(match.result).word, heroName(match.hero), shortDate(match.startTime)].filter(Boolean).join(', ')}. Go to match in list.`

const broken = ref(new Set())
watch(() => props.matches, () => { broken.value = new Set() })
const markBroken = (id) => { broken.value = new Set(broken.value).add(id) }
</script>

<template>
  <section class="momentum v-panel" aria-label="Momentum" :style="{ '--games': matches.length }">
    <div class="flex items-center justify-between gap-3 px-3.5">
      <StreakBadge v-if="streak?.highlight" :streak="streak" size="lg" />
      <h2 v-else class="display-font text-2xl text-[#f4f1e7] sm:text-3xl">Momentum</h2>
      <div v-if="form?.games" class="shrink-0 text-right text-xs leading-tight text-[#c5cec8]">
        <p class="text-[1.3rem] font-bold text-white tabular-nums">{{ form.wins }}–{{ form.losses }}</p>
        <p>last {{ form.games }}</p>
        <FormDelta :change="form.winRateDelta" />
      </div>
    </div>
    <div class="momentum-reel reel">
      <div class="momentum-run">
        <div class="momentum-line">
          <svg :viewBox="`0 0 ${matches.length} ${HEIGHT}`" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient :id="gradientId" gradientUnits="userSpaceOnUse" x1="0" x2="0" :y1="LEVEL.WIN" :y2="LEVEL.LOSS">
                <stop stop-color="#70e2a1" /><stop offset="1" stop-color="#ff777d" />
              </linearGradient>
            </defs>
            <path :d="path" fill="none" :stroke="`url(#${gradientId})`" stroke-width="3" vector-effect="non-scaling-stroke" />
          </svg>
        </div>
        <button
          v-for="(match, index) in matches"
          :key="match.matchId"
          type="button"
          class="momentum-game"
          :class="resultOf(match.result).class"
          :style="{ '--index': index }"
          :aria-pressed="selected === index"
          :aria-label="label(match)"
          @click="$emit('select', index)"
        >
          <span class="momentum-face" :style="{ top: `${levelOf(match.result)}px` }">
            <img v-if="imageUrl(match.hero?.image) && !broken.has(match.matchId)" :src="imageUrl(match.hero.image)" alt="" @error="markBroken(match.matchId)" />
            <span v-else class="display-font">?</span>
            <ResultMark :result="match.result" class="momentum-mark" />
          </span>
        </button>
      </div>
    </div>
    <p class="momentum-ends">
      <span>Newest</span><span v-if="matches.length > 3">Tap a game</span><span v-if="matches.length > 1">Oldest</span>
    </p>
  </section>
</template>

<style scoped>
.momentum {
  padding: .8rem 0 .55rem;
}

.momentum-reel {
  margin-top: .5rem;
  padding: 0 .4rem;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

.momentum-run {
  position: relative;
  display: flex;
  min-width: calc(var(--games) * 50px);
  max-width: calc(var(--games) * 76px);
  height: 148px;
  background: linear-gradient(rgba(112, 226, 161, .13), transparent 48%, transparent 52%, rgba(255, 119, 125, .12));
}

.momentum-run::before {
  content: '';
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  border-top: 1px dashed rgba(255, 255, 255, .22);
}

.momentum-line {
  position: absolute;
  inset: 0;
}

.momentum-line svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.momentum-game {
  position: relative;
  flex: 1;
  height: 148px;
  border-radius: .3rem;
  scroll-snap-align: start;
}

.momentum-game:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -3px;
}

.momentum-game:active {
  background: rgba(255, 255, 255, .08);
}

.momentum-face {
  position: absolute;
  left: 50%;
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 3px solid var(--result);
  border-radius: 50%;
  background: #14121c;
  translate: -50% -50%;
  transition: box-shadow .2s;
}

.momentum-face img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.momentum-game[aria-pressed='true'] .momentum-face {
  box-shadow: 0 0 0 3px var(--accent-bright), 0 0 22px var(--accent);
}

.momentum-face .momentum-mark {
  position: absolute;
  right: -9px;
  bottom: -7px;
  width: 20px;
  height: 20px;
  border: 2px solid #14121c;
  border-radius: 50%;
  font-size: .6875rem;
}

.momentum-ends {
  display: flex;
  justify-content: space-between;
  max-width: calc(var(--games) * 76px + .8rem);
  padding: .3rem .85rem 0;
  color: #aab4b1;
  font-size: .72rem;
}

@media (min-width: 640px) {
  .momentum {
    padding: 1.1rem .6rem .8rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .momentum-line {
    animation: draw 1s .15s ease-out backwards;
  }

  .momentum-face {
    animation: pop .35s calc(.2s + var(--index) * 45ms) cubic-bezier(.22, 1, .36, 1) backwards;
  }
}

@keyframes draw {
  from { clip-path: inset(-9px 100% -9px 0); }
  to { clip-path: inset(-9px 0 -9px 0); }
}

@keyframes pop {
  from { opacity: 0; scale: .3; }
}
</style>
