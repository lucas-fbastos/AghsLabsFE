<script setup>
import { computed } from 'vue'
import FormDelta from './FormDelta.vue'
import { resultOf } from '../../lib/profile.js'

const props = defineProps({ form: { type: Object, required: true } })
const label = computed(() => `Results, newest first: ${props.form.results.map(result => resultOf(result).word).join(', ')}`)
</script>

<template>
  <div>
    <div class="mb-2 flex flex-wrap items-baseline gap-x-2 text-[.78rem]">
      <span class="text-[1.05rem] font-bold text-[#f4f1e7] tabular-nums">{{ form.wins }}–{{ form.losses }}</span>
      <span class="muted">last {{ form.games }}</span>
      <FormDelta :change="form.winRateDelta" class="ml-auto" />
    </div>
    <div class="ticks" role="img" :aria-label="label">
      <span v-for="(result, index) in form.results" :key="index" class="tick" :class="resultOf(result).class" :style="{ '--index': index }">{{ resultOf(result).letter }}</span>
    </div>
  </div>
</template>

<style scoped>
.ticks {
  display: grid;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  gap: 3px;
}

.tick {
  display: grid;
  height: var(--tick-height, 20px);
  place-items: center;
  border-radius: 2px 5px;
  background: var(--result);
  color: #0c0a12;
  font-size: .6875rem;
  font-weight: 700;
  line-height: 1;
}

.tick.result-loss {
  background: color-mix(in srgb, var(--loss) 18%, #0c0a12);
  color: var(--loss);
}

@media (prefers-reduced-motion: no-preference) {
  .tick {
    animation: tick .3s calc(.2s + var(--index) * 25ms) backwards;
  }
}

@keyframes tick {
  from { opacity: 0; transform: scaleY(.2); }
}
</style>
