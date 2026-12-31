<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Clock3, Coins } from '@lucide/vue'
import { imageUrl, number } from '../../../lib/dota.js'

/** The details of an item, next to the element it belongs to. */
// A teleport takes no attributes, so the card gets them.
defineOptions({ inheritAttrs: false })
const props = defineProps({
  /** `ItemDetails` from the API. */
  item: { type: Object, required: true },
  anchor: { type: Object, required: true },
})

const GAP = 10
const EDGE = 8
const card = useTemplateRef('card')
const position = ref({ left: '0px', top: '0px' })

const cost = computed(() => props.item.cost === 0 ? 'Free' : props.item.cost == null ? '' : number(props.item.cost))
const typeName = type => type ? type[0].toUpperCase() + type.slice(1) : ''

/** Below the anchor, or above when it only fits there, and always inside the window. */
function place() {
  const { width, height } = card.value.getBoundingClientRect()
  const anchor = props.anchor.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const above = anchor.top - GAP - height
  const below = anchor.bottom + GAP
  const fitsBelow = below + height <= clientHeight - EDGE
  const top = fitsBelow || above < EDGE ? Math.min(below, clientHeight - EDGE - height) : above
  const left = Math.min(anchor.left + anchor.width / 2 - width / 2, clientWidth - EDGE - width)
  // Relative to the page, so the card scrolls along with its item.
  position.value = { left: `${Math.max(EDGE, left) + window.scrollX}px`, top: `${Math.max(EDGE, top) + window.scrollY}px` }
}

onMounted(() => {
  place()
  window.addEventListener('resize', place)
})
onBeforeUnmount(() => window.removeEventListener('resize', place))
watch(() => [props.item, props.anchor], place, { flush: 'post' })
</script>

<template>
  <Teleport to="body">
    <div ref="card" v-bind="$attrs" class="item-card" role="tooltip" :style="position">
      <div class="flex items-center gap-3">
        <img v-if="imageUrl(item.image)" :src="imageUrl(item.image)" alt="" class="item-card-image" />
        <div class="min-w-0">
          <p class="display-font text-xl leading-tight text-[#f4f1e7]">{{ item.name || 'Unknown item' }}</p>
          <p v-if="cost" class="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#e7b451]"><Coins :size="14" aria-hidden="true" /><span class="sr-only">Cost: </span>{{ cost }}</p>
        </div>
      </div>
      <ul v-if="item.attributes.length" class="item-card-part text-[#dfe4de]">
        <li v-for="attribute in item.attributes" :key="attribute">{{ attribute }}</li>
      </ul>
      <div v-for="(ability, index) in item.abilities" :key="index" class="item-card-part">
        <p class="font-bold text-[var(--accent-bright)]"><template v-if="ability.type">{{ typeName(ability.type) }}: </template>{{ ability.title }}</p>
        <p class="mt-0.5 whitespace-pre-line text-[#dfe4de]">{{ ability.description }}</p>
      </div>
      <p v-if="item.cooldown" class="item-card-part flex items-center gap-1.5 text-[#c5cec8]"><Clock3 :size="14" aria-hidden="true" />{{ item.cooldown }}s cooldown</p>
      <p v-if="item.notes" class="item-card-part whitespace-pre-line text-[#c5cec8]">{{ item.notes }}</p>
      <p v-if="item.lore" class="item-card-part italic muted">{{ item.lore }}</p>
    </div>
  </Teleport>
</template>

<style scoped>
.item-card {
  position: absolute;
  z-index: 50;
  width: min(21rem, 100vw - 1.5rem);
  max-height: calc(100dvh - 1rem);
  overflow-y: auto;
  padding: .9rem 1rem;
  border: 2px solid var(--accent-border);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(170deg, #24122e, #100d17 45%);
  box-shadow: 0 16px 50px rgba(0, 0, 0, .65);
  font-size: .8rem;
  line-height: 1.45;
  scrollbar-width: thin;
}

.item-card-image {
  width: 3.9rem;
  aspect-ratio: 88 / 64;
  flex: none;
  border-radius: .25rem .6rem;
  object-fit: cover;
}

.item-card-part {
  margin-top: .6rem;
  padding-top: .6rem;
  border-top: 1px solid rgba(255, 255, 255, .1);
}
</style>
