<script setup>
import { ref } from 'vue'
import HeroPortrait from '../HeroPortrait.vue'
import { useHeroRepel } from '../../composables/useHeroRepel.js'
import { attributeName } from '../../lib/dota.js'

const props = defineProps({
  heroes: { type: Array, required: true },
  selectedId: { type: Number, default: null },
  /** Set when there is nothing to choose, so the cards are not buttons. */
  readonly: { type: Boolean, default: false },
})
defineEmits(['select'])

const grid = ref(null)
useHeroRepel(grid, () => props.heroes, { scale: 1.12 })

const archetypes = hero => (hero.roles || []).map(role => role.description).filter(Boolean).join(' · ') || hero.attackType || 'Hero'
</script>

<template>
  <!-- Columns follow the space available, because the pages using this differ in width. -->
  <div class="@container">
    <div ref="grid" class="relative grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
      <component
        :is="readonly ? 'div' : 'button'"
        v-for="hero in heroes"
        :key="hero.id"
        :type="readonly ? undefined : 'button'"
        class="panel hero-card hero-repel flex min-w-0 items-center gap-4 rounded-xl p-3.5 text-left"
        :data-hero="hero.id"
        :aria-pressed="readonly ? undefined : hero.id === selectedId"
        @click="readonly || $emit('select', hero)"
      >
        <HeroPortrait :hero="hero" size="large" aria-hidden="true" />
        <span class="min-w-0 flex-1">
          <span class="block text-sm leading-tight font-bold break-words text-[#f0eee5]">{{ hero.localizedName }}</span>
          <span class="mt-1 block text-xs muted">{{ attributeName(hero.primaryAttribute) }}</span>
          <span class="mt-1 block truncate text-[.65rem] text-[#d946ff]">{{ archetypes(hero) }}</span>
        </span>
      </component>
    </div>
  </div>
</template>

<style scoped>
.hero-card[aria-pressed='true'] {
  border-color: var(--accent-bright);
  background: #2a1233;
}

.hero-card:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

@media (hover: hover) {
  .hero-card:hover {
    border-color: var(--accent-bright);
    box-shadow: 0 10px 30px rgba(0, 0, 0, .7), 0 0 30px rgba(217, 70, 255, .35);
  }
}
</style>
