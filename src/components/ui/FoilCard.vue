<script setup>
/** The purple foil surface of the player card. */
</script>

<template>
  <div class="foil-card">
    <slot />
    <div class="foil-sheen" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.foil-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: .4rem 1.4rem;
  background: linear-gradient(150deg, #ea73ff, #5a1a72 35%, #2c1540 60%, #b04ed0);
}

/* The card's own gradient shows as a 2px foil border around this layer. */
.foil-card::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 2px;
  border-radius: .3rem 1.3rem;
  background:
    repeating-linear-gradient(115deg, rgba(255, 255, 255, .035) 0 2px, transparent 2px 9px),
    radial-gradient(circle at 60% 22%, rgba(217, 70, 255, .55), transparent 62%),
    linear-gradient(170deg, #4a1a60, #130e1c 62%);
}

.foil-sheen {
  position: absolute;
  inset: -20% auto -20% -60%;
  width: 45%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .22), transparent);
  transform: skewX(-20deg);
  pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
  .foil-sheen {
    animation: foil-sheen 1.1s .7s ease-in-out forwards;
  }
}

@keyframes foil-sheen {
  to { left: 140%; }
}
</style>
