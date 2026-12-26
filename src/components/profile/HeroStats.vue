<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Heart, Star, Trophy } from '@lucide/vue'
import HeroBars from './heroes/HeroBars.vue'
import HeroPicker from './heroes/HeroPicker.vue'
import HeroRings from './heroes/HeroRings.vue'
import SectionTitle from './SectionTitle.vue'

const LAYOUTS = { rings: HeroRings, bars: HeroBars, frames: HeroPicker }
const props = defineProps({
  best: { type: Array, required: true },
  favorites: { type: Array, required: true },
  minGames: { type: Number, default: null },
  layout: { type: String, required: true },
  /** Shows both lists side by side, without tabs, on wide screens. */
  split: { type: Boolean, default: false },
})
const id = useId()
const wide = useMediaQuery('(min-width: 1200px)')
const lists = computed(() => [
  { key: 'best', title: 'Best', icon: Trophy, heroes: props.best, note: props.minGames ? `At least ${props.minGames} games` : '' },
  { key: 'favorites', title: 'Most played', icon: Heart, heroes: props.favorites, byGames: true },
].filter(list => list.heroes.length))
const sideBySide = computed(() => props.split && wide.value && lists.value.length > 1)
const tabbed = computed(() => lists.value.length > 1 && !sideBySide.value)

const chosen = ref('best')
const active = computed(() => lists.value.some(list => list.key === chosen.value) ? chosen.value : lists.value[0]?.key)

const STEPS = { ArrowRight: 1, ArrowLeft: -1 }
async function moveTab(event, index) {
  const count = lists.value.length
  const next = event.key === 'Home' ? 0
    : event.key === 'End' ? count - 1
      : event.key in STEPS ? (index + STEPS[event.key] + count) % count : null
  if (next == null) return
  event.preventDefault()
  const tablist = event.currentTarget.parentElement
  chosen.value = lists.value[next].key
  await nextTick()
  tablist.children[next].focus()
}
</script>

<template>
  <section v-if="lists.length">
    <SectionTitle :icon="Star" :title="lists.length > 1 ? 'Heroes' : lists[0].title" />
    <div v-if="tabbed" role="tablist" aria-label="Heroes" class="mb-3.5 flex gap-1.5">
      <button
        v-for="(list, index) in lists"
        :id="`${id}-tab-${list.key}`"
        :key="list.key"
        type="button"
        role="tab"
        class="hero-tab"
        :aria-selected="list.key === active"
        :aria-controls="`${id}-panel-${list.key}`"
        :tabindex="list.key === active ? 0 : -1"
        @click="chosen = list.key"
        @keydown="moveTab($event, index)"
      >
        <component :is="list.icon" :size="15" aria-hidden="true" />{{ list.title }}
      </button>
    </div>
    <div :class="sideBySide && 'grid grid-cols-2 gap-4'">
      <!-- Both lists stay mounted, so switching tabs does not replay their animations. -->
      <div
        v-for="list in lists"
        v-show="sideBySide || list.key === active"
        :id="`${id}-panel-${list.key}`"
        :key="list.key"
        class="min-w-0"
        :role="tabbed ? 'tabpanel' : null"
        :aria-labelledby="tabbed ? `${id}-tab-${list.key}` : null"
      >
        <h3 v-if="sideBySide" class="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#e6dbe9]">
          <component :is="list.icon" :size="15" class="gold" aria-hidden="true" />{{ list.title }}
        </h3>
        <component :is="LAYOUTS[layout]" :heroes="list.heroes" :by-games="list.byGames" />
        <p v-if="list.note" class="mt-2 text-[.72rem] text-[#aab4b1]">{{ list.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-tab {
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  gap: .4rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 99px;
  color: #aebbb4;
  font-size: .8rem;
  font-weight: 700;
  white-space: nowrap;
}

.hero-tab[aria-selected='true'],
.hero-tab:active {
  border-color: var(--accent-border);
  background: var(--accent-soft);
  color: #f3b4ff;
}

.hero-tab:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}
</style>
