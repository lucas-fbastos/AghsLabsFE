<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, useTemplateRef, watch } from 'vue'
import { ChevronDown, Heart, RefreshCw, WifiOff } from '@lucide/vue'
import ProfileMessage from './ProfileMessage.vue'
import SavedLineups from './SavedLineups.vue'
import SectionTitle from './SectionTitle.vue'
import { useLikedMatches } from '../../composables/useLikedMatches.js'
import { useSession } from '../../composables/useSession.js'
import { api } from '../../lib/api.js'
import { toSavedEntry } from '../../lib/match.js'

// The matches the signed-in player saved.

/** How many to show at first and to add. Also the most the server returns at once. */
const STEP = 5
const { user } = useSession()
const { ids, status, error, load } = useLikedMatches()

const shown = ref(STEP)
const visible = computed(() => ids.value.slice(0, shown.value))
/** By match ID: `undefined` while loading, and null when there are no details, as for a live match. */
const overviews = reactive(new Map())
const requested = new Set()
const failed = ref(false)
const entries = computed(() => visible.value.map(id => toSavedEntry(id, overviews.get(id), user.value?.accountId)))
const controller = new AbortController()

async function loadOverviews(matchIds) {
  matchIds.forEach(id => requested.add(id))
  try {
    const found = await api.matchOverviews(matchIds, controller.signal)
    matchIds.forEach(id => overviews.set(id, found.find(overview => overview.matchId === id) ?? null))
  } catch {
    if (controller.signal.aborted) return
    matchIds.forEach(id => overviews.set(id, null))
    failed.value = true
  }
}

function loadMissing() {
  const missing = visible.value.filter(id => !requested.has(id))
  for (let start = 0; start < missing.length; start += STEP) loadOverviews(missing.slice(start, start + STEP))
}
watch(visible, loadMissing, { immediate: true })
onBeforeUnmount(() => controller.abort())

function retry() {
  failed.value = false
  for (const [id, overview] of overviews) {
    if (overview) continue
    overviews.delete(id)
    requested.delete(id)
  }
  loadMissing()
}

// Removing a match also removes the heart that had the focus, so keep the keyboard in this section.
const root = useTemplateRef('root')
watch(ids, async () => {
  if (!root.value?.contains(document.activeElement)) return
  await nextTick()
  if (!root.value?.contains(document.activeElement)) root.value?.focus({ preventScroll: true })
})
</script>

<template>
  <section ref="root" class="min-w-0 outline-none" tabindex="-1" aria-label="Saved matches">
    <SectionTitle :icon="Heart" title="Saved matches" :note="ids.length ? String(ids.length) : ''" />

    <div v-if="status === 'loading'" class="v-panel h-28 animate-pulse motion-reduce:animate-none" role="status">
      <span class="sr-only">Loading saved matches…</span>
    </div>
    <ProfileMessage v-else-if="status === 'error'" :icon="WifiOff" title="Saved matches are unavailable" :text="error" compact role="alert">
      <button type="button" class="ghost-button" @click="load"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
    </ProfileMessage>
    <ProfileMessage v-else-if="!ids.length" :icon="Heart" title="No saved matches yet" text="Tap the heart on any match to keep it here." compact />
    <template v-else>
      <SavedLineups :entries="entries" />
      <div v-if="failed || ids.length > shown" class="mt-4 flex flex-wrap justify-center gap-3">
        <button v-if="failed" type="button" class="ghost-button min-h-12" @click="retry">
          <RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Load details again</span>
        </button>
        <button v-if="ids.length > shown" type="button" class="ghost-button min-h-12" @click="shown += STEP">
          <span class="text-sm font-bold">Show more</span><ChevronDown :size="16" aria-hidden="true" />
        </button>
      </div>
    </template>
  </section>
</template>
