<script setup>
import { resultOf } from '../../lib/profile.js'

defineProps({ result: { type: String, default: null } })
</script>

<template>
  <span class="result-mark" :class="resultOf(result).class" aria-hidden="true">{{ resultOf(result).letter }}</span>
</template>

<style scoped>
.result-mark {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  border-radius: .2rem .45rem;
  background: var(--result);
  color: #0c0a12;
  font-size: .75rem;
  font-weight: 700;
  line-height: 1;
}

/* Losses are outlined, so wins and losses differ without colour too. */
.result-mark.result-loss {
  background: color-mix(in srgb, var(--loss) 20%, #0c0a12);
  box-shadow: inset 0 0 0 1.5px var(--loss);
  color: var(--loss);
}

.result-mark.result-none {
  background: #17161d;
  box-shadow: inset 0 0 0 1.5px var(--unknown);
  color: #b8bdca;
}
</style>
