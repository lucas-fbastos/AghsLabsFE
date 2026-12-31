<script setup>
import HeroArt from '../ui/HeroArt.vue'

/** A scene across the top of the page, with the heroes on the right. It scrolls away with the page. */
defineProps({ heroes: { type: Array, required: true } })
</script>

<template>
  <div class="stage" :class="heroes.length > 1 && 'stage-group'" aria-hidden="true">
    <div class="stage-heroes">
      <div v-for="hero in heroes" :key="hero.image" class="stage-hero" :style="{ '--face': `${hero.face ?? 50}%` }"><HeroArt :hero="hero" /></div>
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: absolute;
  inset: 0 0 auto;
  height: 31rem;
  overflow: hidden;
  pointer-events: none;
  background:
    linear-gradient(180deg, transparent 55%, #151515),
    radial-gradient(45% 75% at 74% 55%, rgba(217, 70, 255, .34), transparent),
    linear-gradient(100deg, #1c1024, #2c1239 70%, #1c1024);
}

.stage-heroes {
  position: absolute;
  top: 5rem;
  right: max(1rem, (100% - 1300px) / 2);
  bottom: 1rem;
  width: 41rem;
}

.stage-hero {
  position: absolute;
  bottom: 0;
  left: var(--x, 50%);
  height: 100%;
  aspect-ratio: 1.6;
  /* The face, not the picture, goes to its place. */
  translate: calc(var(--face) * -1) 0;
  -webkit-mask: linear-gradient(#000 62%, transparent 96%), linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  -webkit-mask-composite: source-in;
  mask: linear-gradient(#000 62%, transparent 96%), linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-composite: intersect;
}

.stage-group .stage-hero {
  bottom: 34%;
  height: 58%;
}

.stage-group .stage-hero:nth-child(1) { --x: 16%; --from: -40px; }
.stage-group .stage-hero:nth-child(3) { --x: 86%; --from: 40px; }

.stage-group .stage-hero:nth-child(2) {
  --x: 47%;
  z-index: 1;
  bottom: 2%;
  height: 66%;
}

@media (prefers-reduced-motion: no-preference) {
  .stage-hero {
    animation: step-in .6s cubic-bezier(.22, 1, .36, 1) backwards;
  }
}

@keyframes step-in {
  from { opacity: 0; transform: translate(var(--from, 0), 18px) scale(.94); }
}
</style>
