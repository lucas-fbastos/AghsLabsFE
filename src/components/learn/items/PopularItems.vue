<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { PackageSearch, RefreshCw, ShoppingBag, WifiOff } from '@lucide/vue'
import ProfileMessage from '../../profile/ProfileMessage.vue'
import SectionTitle from '../../profile/SectionTitle.vue'
import ItemTooltip from './ItemTooltip.vue'
import { api } from '../../../lib/api.js'
import { imageUrl } from '../../../lib/dota.js'

/** What pros buy on a hero in each phase of the game. Pointing at an item, or picking it, shows its details. */
const props = defineProps({
  heroId: { type: Number, required: true },
  name: { type: String, required: true },
})

const PHASES = [
  { key: 'startGame', label: 'Starting items' },
  { key: 'earlyGame', label: 'Early game' },
  { key: 'midGame', label: 'Mid game' },
  { key: 'lateGame', label: 'Late game' },
]

const popular = shallowRef(null)
const loading = ref(false)
const error = ref('')
let controller

const phases = computed(() => PHASES
  .map(phase => ({ ...phase, items: popular.value?.[phase.key] || [] }))
  .filter(phase => phase.items.length))

async function load() {
  controller?.abort()
  const { signal } = controller = new AbortController()
  loading.value = true
  error.value = ''
  try {
    const result = await api.heroPopularItems(props.heroId, signal)
    if (!signal.aborted) popular.value = result
  } catch (err) {
    if (signal.aborted) return
    error.value = err.message
  }
  if (!signal.aborted) loading.value = false
}

const broken = ref(new Set())
const markBroken = (id) => { broken.value = new Set(broken.value).add(id) }

/** The item with its details open, as `{ key, item, anchor }`. */
const open = shallowRef(null)
let closing
function show(key, item, event) {
  clearTimeout(closing)
  open.value = { key, item, anchor: event.currentTarget }
}
function close() {
  clearTimeout(closing)
  open.value = null
}
const keep = () => clearTimeout(closing)
/** Leaves time to move the mouse onto the details. */
function leave(event) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(closing)
  closing = setTimeout(close, 150)
}
// A touch also "enters", but is handled as a click.
const enter = (key, item, event) => { if (event.pointerType === 'mouse') show(key, item, event) }
const blur = (key) => { if (open.value?.key === key) close() }

// Not every browser moves the focus when tapping elsewhere.
const pressOutside = (event) => { if (!event.target.closest?.('.popular-item, .item-card')) close() }
const escape = (event) => { if (event.key === 'Escape') close() }

onMounted(() => {
  load()
  document.addEventListener('pointerdown', pressOutside)
  document.addEventListener('keydown', escape)
})
onBeforeUnmount(() => {
  controller?.abort()
  clearTimeout(closing)
  document.removeEventListener('pointerdown', pressOutside)
  document.removeEventListener('keydown', escape)
})
</script>

<template>
  <section class="mt-6" aria-label="Popular items">
    <SectionTitle :icon="ShoppingBag" title="Popular items" class="mb-1!" />
    <p class="max-w-2xl text-sm leading-6 muted">What pros buy on {{ name }}, and how often.</p>

    <div class="mt-4">
      <div v-if="loading" class="grid gap-4 lg:grid-cols-2" role="status">
        <div v-for="phase in PHASES" :key="phase.key" class="v-panel h-32 animate-pulse motion-reduce:animate-none"></div>
        <span class="sr-only">Loading popular items…</span>
      </div>
      <ProfileMessage v-else-if="error" :icon="WifiOff" title="Popular items are unavailable" :text="error" compact role="alert">
        <button type="button" class="ghost-button" @click="load"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
      </ProfileMessage>
      <ProfileMessage v-else-if="!phases.length" :icon="PackageSearch" title="No popular items yet" :text="`There isn’t enough data on ${name} yet.`" compact />
      <div v-else class="grid gap-4 lg:grid-cols-2">
        <div v-for="phase in phases" :key="phase.key" class="v-panel p-4">
          <h3 class="text-sm font-bold text-[#dfe4de]">{{ phase.label }}</h3>
          <ul class="popular-items" :aria-label="phase.label">
            <li v-for="{ item, count } in phase.items" :key="item.itemId">
              <button
                type="button"
                class="popular-item"
                :aria-label="`${item.name || 'Unknown item'}, bought ${count} ${count === 1 ? 'time' : 'times'}`"
                :aria-describedby="open?.key === `${phase.key}-${item.itemId}` ? 'popular-item-details' : undefined"
                @pointerenter="enter(`${phase.key}-${item.itemId}`, item, $event)"
                @pointerleave="leave"
                @focus="show(`${phase.key}-${item.itemId}`, item, $event)"
                @blur="blur(`${phase.key}-${item.itemId}`)"
                @click="show(`${phase.key}-${item.itemId}`, item, $event)"
              >
                <img v-if="imageUrl(item.image) && !broken.has(item.itemId)" :src="imageUrl(item.image)" alt="" loading="lazy" @error="markBroken(item.itemId)" />
                <span v-else class="popular-item-name">{{ item.name || '?' }}</span>
                <span class="popular-item-count" aria-hidden="true">{{ count }}×</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <ItemTooltip v-if="open" id="popular-item-details" :item="open.item" :anchor="open.anchor" @pointerenter="keep" @pointerleave="leave" />
  </section>
</template>

<style scoped>
.popular-items {
  display: grid;
  max-width: 32rem;
  margin-top: .75rem;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: .9rem .65rem;
}

.popular-item {
  position: relative;
  display: grid;
  width: 100%;
  aspect-ratio: 88 / 64;
  place-items: center;
  border-radius: .3rem .8rem;
  background: #0f0e15;
  box-shadow: 0 0 0 1px var(--accent-border);
}

.popular-item:hover {
  box-shadow: 0 0 0 2px var(--accent-bright);
}

.popular-item:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}

.popular-item img {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
}

.popular-item-name {
  padding: .2rem;
  overflow: hidden;
  font-size: .7rem;
  line-height: 1.1;
  text-align: center;
}

.popular-item-count {
  position: absolute;
  right: -.3rem;
  bottom: -.45rem;
  padding: 0 .4rem;
  border-radius: 99px;
  background: #2a1233;
  box-shadow: 0 0 0 1px var(--accent-bright);
  color: #fff;
  font-size: .72rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* Six in a row would be too small to tap. */
@media (max-width: 479px) {
  .popular-items {
    grid-template-columns: repeat(3, minmax(0, 5rem));
  }
}
</style>
