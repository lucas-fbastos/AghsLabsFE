<script setup>
/** Large text in the Dire font. A shine crosses the letters after `delay` seconds, then every five. */
defineProps({ delay: { type: Number, default: 0.7 } })
</script>

<template>
  <span class="shiny-text" :style="{ '--shine-delay': `${delay}s` }"><slot /></span>
</template>

<style scoped>
.shiny-text {
  display: inline-block;
  padding: .06em .1em;
  font-family: 'Metal Mania', 'Marcellus', Georgia, serif;
  font-weight: 400;
  line-height: 1;
  background: linear-gradient(105deg, #f0a0ff 0 43%, #fff 48% 52%, #f0a0ff 57% 100%) 100% 0 / 320% 100% no-repeat;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 16px rgba(217, 70, 255, .6)) drop-shadow(0 2px 3px #000);
}

@media (prefers-reduced-motion: no-preference) {
  .shiny-text {
    animation: shine 5s var(--shine-delay) infinite both;
  }
}

/* Crosses in 1.2s, then rests. Both ends show only the base colour, so the restart is invisible. */
@keyframes shine {
  0% { background-position: 100% 0; animation-timing-function: ease-in-out; }
  24%, 100% { background-position: 0 0; }
}
</style>
