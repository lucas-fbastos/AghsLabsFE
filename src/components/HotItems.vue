<script setup>
import { Flame } from '@lucide/vue'
import { imageUrl } from '../lib/dota.js'
import SectionTitle from './profile/SectionTitle.vue'

/** Items owned by more than one player, most common first. */
defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <section v-if="items.length">
    <SectionTitle :icon="Flame" title="Hottest items" />
    <ul class="flex flex-wrap gap-2.5">
      <li v-for="item in items" :key="item.itemId" class="hot-item">
        <img v-if="imageUrl(item.image)" :src="imageUrl(item.image)" :alt="item.name || 'Unknown item'" loading="lazy" />
        <span v-else class="hot-item-name">{{ item.name || '?' }}</span>
        <span class="hot-item-count"><span class="sr-only">, owned </span>{{ item.count }}×</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.hot-item {
  position: relative;
  display: grid;
  width: 3.9rem;
  aspect-ratio: 88 / 64;
  place-items: center;
  border-radius: .3rem .8rem;
  background: #0f0e15;
  box-shadow: 0 0 0 1px var(--accent-border);
}

.hot-item img {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
}

.hot-item-name {
  padding: .2rem;
  overflow: hidden;
  font-size: .7rem;
  line-height: 1.1;
  text-align: center;
}

.hot-item-count {
  position: absolute;
  right: -.3rem;
  bottom: -.3rem;
  padding: 0 .4rem;
  border-radius: 99px;
  background: #2a1233;
  box-shadow: 0 0 0 1px var(--accent-bright);
  color: #fff;
  font-size: .78rem;
  font-weight: 700;
}
</style>
