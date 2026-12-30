<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { ExternalLink, RefreshCw, Swords, TriangleAlert, WifiOff, X } from '@lucide/vue'
import VariantSwitcher from '../../VariantSwitcher.vue'
import ProfileMessage from '../../profile/ProfileMessage.vue'
import HeroIcon from '../../ui/HeroIcon.vue'
import PickerCards from './PickerCards.vue'
import PickerFaceOff from './PickerFaceOff.vue'
import PickerList from './PickerList.vue'
import { useVariant } from '../../../composables/useVariant.js'
import { api } from '../../../lib/api.js'
import { chosenPairLink } from '../../../lib/comparison.js'
import { displayName, shortDate } from '../../../lib/dota.js'
import { focusHeading } from '../../../lib/focus.js'
import { heroName, kdaText, resultOf, whole } from '../../../lib/profile.js'

/** Lets the player pick one of their own matches to compare with a pro's win on the same hero. */
const props = defineProps({
  /** The pro's win, or null while closed. */
  win: { type: Object, default: null },
  accountId: { type: String, required: true },
  /** The path to come back to. */
  learningId: { type: Number, required: true },
})
const emit = defineEmits(['close'])

const DESIGNS = [
  { key: 'a', name: 'List', component: PickerList },
  { key: 'b', name: 'Cards', component: PickerCards },
  { key: 'c', name: 'Face-off', component: PickerFaceOff, wide: true },
]
const { variant, index, cycle } = useVariant('learn-picker', DESIGNS, 'picker')

const dialog = useTemplateRef('dialog')
const body = useTemplateRef('body')
const found = ref(null)
const loading = ref(false)
const error = ref('')
let controller

const hero = computed(() => props.win?.match.hero)
const pro = computed(() => props.win ? displayName(props.win.player) : '')
const items = computed(() => !props.win ? [] : (found.value?.matches || []).map(match => ({
  match,
  to: chosenPairLink({ accountId: props.accountId, match }, { accountId: props.win.player.accountId, match: props.win.match }, props.learningId),
  label: `${[
    resultOf(match.result).word,
    kdaText(match),
    match.goldPerMinute != null && `${whole(match.goldPerMinute)} GPM`,
    shortDate(match.startTime),
  ].filter(Boolean).join(', ')}. Compare with ${pro.value}.`,
})))

async function load() {
  controller?.abort()
  const { signal } = controller = new AbortController()
  found.value = null
  loading.value = true
  error.value = ''
  try {
    found.value = await api.learnPlayerMatches(props.accountId, hero.value.id, signal)
  } catch (err) {
    if (signal.aborted) return
    error.value = err.message
  }
  if (!signal.aborted) loading.value = false
}

watch(() => props.win, async (win) => {
  if (!win) {
    controller?.abort()
    found.value = null
    return
  }
  load()
  await nextTick()
  dialog.value.showModal()
  focusHeading(dialog.value)
})
watch(variant, () => { if (body.value) body.value.scrollTop = 0 }, { flush: 'post' })
onBeforeUnmount(() => controller?.abort())

// Selecting text and letting go outside also ends in a click on the backdrop, so the press counts too.
let pressedOutside = false
const press = (event) => { pressedOutside = event.target === dialog.value }
const release = () => { if (pressedOutside) dialog.value.close() }
</script>

<template>
  <dialog
    ref="dialog"
    class="match-picker"
    :class="variant.wide && items.length && 'match-picker-wide'"
    aria-labelledby="match-picker-title"
    @close="emit('close')"
    @pointerdown="press"
    @click.self="release"
  >
    <div v-if="win" class="match-picker-layout">
      <header class="match-picker-head">
        <HeroIcon :hero="hero" class="size-10 sm:size-12" />
        <h2 id="match-picker-title" class="display-font col-start-2 text-[1.3rem] leading-tight text-[#f4f1e7] sm:text-[1.7rem]">Pick your {{ heroName(hero) }} match</h2>
        <button type="button" class="match-picker-close" aria-label="Close" @click="dialog.close()"><X :size="22" aria-hidden="true" /></button>
        <p class="col-span-2 col-start-2 flex min-w-0 flex-wrap items-center gap-x-2.5 text-[.8rem] text-[#c5cec8]">
          <span class="min-w-0 break-words">To compare with <b class="text-white">{{ pro }}</b> <span class="whitespace-nowrap tabular-nums">({{ kdaText(win.match) }})</span></span>
          <RouterLink :to="`/matches/${win.match.matchId}`" target="_blank" rel="noopener noreferrer" class="-my-2 inline-flex min-h-11 items-center gap-1.5 font-bold text-[var(--accent-bright)]">
            Open pro match<span class="sr-only"> in a new tab</span><ExternalLink :size="13" aria-hidden="true" />
          </RouterLink>
        </p>
      </header>

      <div ref="body" class="match-picker-body">
        <div v-if="loading" class="grid gap-2" role="status">
          <div v-for="slot in 5" :key="slot" class="v-panel h-17 animate-pulse motion-reduce:animate-none"></div>
          <span class="sr-only">Loading your matches…</span>
        </div>
        <ProfileMessage v-else-if="error" :icon="WifiOff" title="Couldn’t load your matches" :text="error" compact role="alert">
          <button type="button" class="ghost-button" @click="load"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
        </ProfileMessage>
        <ProfileMessage
          v-else-if="!items.length"
          :icon="Swords"
          :title="`No ${heroName(hero)} matches to compare`"
          text="You have none on the last two patches. Turbo doesn’t count, and matches on a private profile can’t be found."
          compact
          role="status"
        />
        <template v-else>
          <p v-if="found.olderPatch" class="older-patch" role="status">
            <TriangleAlert :size="20" class="shrink-0" aria-hidden="true" />
            <span><b>Older patch.</b> You have no {{ heroName(hero) }} matches on the latest patch, so these are from {{ found.patch }}.</span>
          </p>
          <component :is="variant.component" :items="items" v-bind="variant.wide ? { win } : {}" />
        </template>
      </div>

      <footer v-if="items.length" class="match-picker-foot">
        <VariantSwitcher label="Your matches" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.match-picker {
  width: 100%;
  max-width: none;
  max-height: 92dvh;
  margin: auto 0 0;
  overflow: hidden;
  border: 2px solid var(--accent-border);
  border-bottom: 0;
  border-radius: 1.1rem 1.1rem 0 0;
  background: linear-gradient(170deg, #24122e, #100d17 38%);
  color: #edf0e9;
  box-shadow: 0 0 60px rgba(217, 70, 255, .22);
}

.match-picker::backdrop {
  background: rgba(6, 4, 10, .78);
}

/* Only the list scrolls. */
.match-picker-layout {
  display: flex;
  max-height: calc(92dvh - 2px);
  flex-direction: column;
}

.match-picker-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: .1rem .75rem;
  padding: .85rem .5rem .7rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, .1);
}

.match-picker-close {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: .5rem;
}

.match-picker-close:hover {
  background: var(--accent-soft);
}

.match-picker-close:focus-visible,
.match-picker-head a:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -3px;
}

/* The space at the top scrolls away, so a pinned card sticks to the very edge. */
.match-picker-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0 .75rem max(.75rem, env(safe-area-inset-bottom));
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, .25) transparent;
}

.match-picker-body::before {
  content: '';
  display: block;
  height: .75rem;
}

.match-picker-foot {
  display: flex;
  justify-content: center;
  padding: .5rem .5rem max(.5rem, env(safe-area-inset-bottom));
  border-top: 1px solid rgba(255, 255, 255, .1);
  background: #0f0c15;
}

.older-patch {
  display: flex;
  align-items: center;
  gap: .6rem;
  margin-bottom: .75rem;
  padding: .6rem .8rem;
  border: 1px solid rgba(231, 180, 81, .45);
  border-radius: .3rem .8rem;
  background: rgba(231, 180, 81, .12);
  color: #f0d391;
  font-size: .84rem;
  line-height: 1.35;
}

@media (min-width: 640px) {
  .match-picker {
    width: min(100% - 3rem, 46rem);
    max-height: 86dvh;
    margin: auto;
    border-bottom: 2px solid var(--accent-border);
    border-radius: .4rem 1.4rem;
  }

  .match-picker-wide {
    width: min(100% - 3rem, 58rem);
  }

  .match-picker-layout {
    max-height: calc(86dvh - 4px);
  }

  .match-picker-head {
    padding: 1.1rem .9rem .9rem 1.4rem;
  }

  .match-picker-body {
    padding: 0 1.4rem 1rem;
  }

  .match-picker-body::before {
    height: 1rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .match-picker[open] {
    --rise: 24px;
    animation: picker-in .28s cubic-bezier(.22, 1, .36, 1);
  }

  @media (min-width: 640px) {
    .match-picker[open] {
      --rise: 12px;
    }
  }
}

@keyframes picker-in {
  from { opacity: 0; translate: 0 var(--rise); }
}
</style>
