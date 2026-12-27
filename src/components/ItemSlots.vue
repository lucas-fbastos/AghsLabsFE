<script setup>
import { imageUrl } from '../lib/dota.js'

defineProps({ items: { type: Array, default: () => [] } })
</script>

<template>
  <ul class="item-slots" aria-label="Items">
    <li v-for="index in 6" :key="index" class="item-slot" :aria-hidden="!items?.[index - 1]">
      <img v-if="imageUrl(items?.[index - 1]?.image)" :src="imageUrl(items[index - 1].image)" :alt="items[index - 1].name || 'Item'" loading="lazy" />
    </li>
  </ul>
</template>

<style scoped>
.item-slots {
  display: grid;
  max-width: 19rem;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: .25rem;
}

.item-slot {
  aspect-ratio: 88 / 64;
  overflow: hidden;
  border-radius: .25rem;
  background: rgba(0, 0, 0, .45);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .1);
}

.item-slot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
