<script setup>
import ResultMark from '../../profile/ResultMark.vue'
import HeroIcon from '../../ui/HeroIcon.vue'

/** The hero of a match, framed by its result. */
defineProps({ match: { type: Object, required: true } })
</script>

<template>
  <span class="match-icon" :class="match.result === 'LOSS' && 'match-icon-loss'" aria-hidden="true">
    <HeroIcon :hero="match.hero" class="size-8" />
    <ResultMark :result="match.result" class="match-icon-mark" />
  </span>
</template>

<style scoped>
.match-icon {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 2px solid var(--result);
  border-radius: .25rem .7rem;
  background: color-mix(in srgb, var(--result) 14%, #0c0a12);
}

.match-icon-loss {
  border-style: dashed;
}

.match-icon .match-icon-mark {
  position: absolute;
  right: -7px;
  bottom: -6px;
  width: 1.15rem;
  height: 1.15rem;
  font-size: .66rem;
}
</style>
