<script setup>
import { computed, onMounted, useTemplateRef } from 'vue'
import { Plus } from '@lucide/vue'
import HeroArt from '../ui/HeroArt.vue'
import { describePath } from '../../lib/learn.js'

/** Everything the player is learning, to switch between, and a button to add more. */
const props = defineProps({
  paths: { type: Array, required: true },
  selected: { type: Number, required: true },
  /** Shows all heroes of a role, so it does not look like the path of its first one. */
  lineups: { type: Boolean, default: false },
})
defineEmits(['select', 'add'])
const tabs = computed(() => props.paths.map(path => ({ id: path.learningId, ...describePath(path) })))

// On phones the tabs scroll sideways, so the selected one can start out of view.
const strip = useTemplateRef('strip')
onMounted(() => {
  const tab = strip.value.querySelector('[aria-pressed="true"]')
  if (tab) strip.value.scrollLeft = tab.offsetLeft - strip.value.offsetLeft - 4
})
</script>

<template>
  <div ref="strip" class="path-tabs reel" role="group" aria-label="Your learn paths">
    <button v-for="tab in tabs" :key="tab.id" type="button" class="path-tab" :aria-pressed="tab.id === selected" @click="$emit('select', tab.id)">
      <span class="path-tab-arts" aria-hidden="true">
        <span v-for="hero in lineups ? tab.lineup : [tab.hero]" :key="hero.image" class="path-tab-art"><HeroArt :hero="hero" /></span>
      </span>
      <span class="truncate text-sm font-bold">{{ tab.name }}</span>
    </button>
    <button type="button" class="path-tab path-tab-add" @click="$emit('add')">
      <Plus :size="17" aria-hidden="true" /><span class="text-sm font-bold">Add another</span>
    </button>
  </div>
</template>

<style scoped>
/* The padding leaves room for focus outlines, which scrolling would cut off. */
.path-tabs {
  display: flex;
  gap: .625rem;
  margin: -4px -4px calc(.9rem - 4px);
  padding: 4px;
  overflow-x: auto;
}

@media (min-width: 640px) {
  .path-tabs {
    flex-wrap: wrap;
    overflow: visible;
  }
}

.path-tab {
  display: flex;
  flex: none;
  max-width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: .55rem;
  overflow: hidden;
  padding-right: .95rem;
  border: 2px solid rgba(255, 255, 255, .14);
  border-radius: .3rem .9rem;
  background: #15131d;
  color: #edf0e9;
  transition: border-color .2s;
}

.path-tab[aria-pressed='true'] {
  border-color: var(--accent-bright);
  background: #2a1233;
}

.path-tab:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

.path-tab-arts {
  display: flex;
  align-self: stretch;
  flex: none;
}

.path-tab-art + .path-tab-art {
  margin-left: -1.3rem;
}

.path-tab-art {
  align-self: stretch;
  flex: none;
  width: 3.4rem;
  height: 2.6rem;
}

.path-tab-add {
  padding-left: .85rem;
  border-style: dashed;
  color: var(--accent-bright);
}
</style>
