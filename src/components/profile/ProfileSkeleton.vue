<script setup>
// [height, space below] of each block, so the page barely moves when the data arrives.
const BLOCKS = {
  a: [[98, 12], [240, 24], [28, 28], [232, 22], [152, 22], [152, 0]],
  b: [[440, 24], [28, 14], [380, 0]],
  c: [[84, 12], [240, 24], [28, 14], [76, 10], [76, 10], [76, 10], [76, 10], [76, 0]],
}
defineProps({ variant: { type: String, required: true } })
</script>

<template>
  <div role="status">
    <span class="sr-only">Loading profile…</span>
    <div
      v-for="([height, space], index) in BLOCKS[variant]"
      :key="index"
      class="skeleton"
      :style="{ height: `${height}px`, marginBottom: `${space}px` }"
      aria-hidden="true"
    ></div>
  </div>
</template>

<style scoped>
.skeleton {
  border-radius: .3rem 1.1rem;
  background: rgba(255, 255, 255, .07);
}

@media (prefers-reduced-motion: no-preference) {
  .skeleton {
    animation: pulse 1.4s ease-in-out infinite alternate;
  }
}

@keyframes pulse {
  to { opacity: .45; }
}
</style>
