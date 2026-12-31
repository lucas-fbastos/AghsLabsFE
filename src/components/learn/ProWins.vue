<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useReducedMotion } from 'motion-v'
import { ChevronDown, Hourglass, RefreshCw, SearchX, Trophy, WifiOff } from '@lucide/vue'
import ProfileMessage from '../profile/ProfileMessage.vue'
import SectionTitle from '../profile/SectionTitle.vue'
import MatchPickerModal from './compare/MatchPickerModal.vue'
import WinsPanel from './explore/WinsPanel.vue'
import WinsCards from './wins/WinsCards.vue'
import { useProWinSearch } from '../../composables/useProWinSearch.js'
import { useSession } from '../../composables/useSession.js'
import { groupWins, winAction, winKey } from '../../lib/learn.js'

const props = defineProps({
  path: { type: Object, required: true },
  /** The role or hero being learned. */
  name: { type: String, required: true },
})

const { hero, player, wins, loading, error, added, ended, filtered, filter, more } = useProWinSearch(props.path)
// A hero path has only one hero, so there is nothing to choose or group by.
const byRole = props.path.type === 'role'

const groupBy = ref('none')
const groups = computed(() => groupBy.value === 'none' ? [] : groupWins(wins.value, groupBy.value))
const chosen = ref(null)
// A new search or grouping starts with everything in view.
watch([hero, player, groupBy], () => { chosen.value = null })
const group = computed(() => groups.value.find(entry => entry.key === chosen.value))
const shown = computed(() => group.value?.wins || wins.value)

const news = computed(() => {
  if (loading.value) return 'Loading more wins…'
  if (added.value) return `${added.value} ${added.value === 1 ? 'win' : 'wins'} added.`
  if (added.value === null || ended.value) return ''
  return 'No matching wins in this stretch. Load more to look further back.'
})

const reduced = useReducedMotion()
const cards = useTemplateRef('cards')
const end = useTemplateRef('end')

/** Loads more wins and moves to the first new one. */
async function loadMore() {
  if (loading.value) return
  const known = new Set(wins.value.map(winKey))
  await more()
  // Still loading means that a new search replaced this one.
  if (error.value || loading.value) return
  const isNew = win => !known.has(winKey(win))
  if (wins.value.some(isNew) && !shown.value.some(isNew)) chosen.value = null
  await nextTick()
  const card = cards.value?.$el.children[shown.value.findIndex(isNew)]
  if (card) {
    card.scrollIntoView({ block: 'start', behavior: reduced.value ? 'instant' : 'smooth' })
    card.querySelector('a, button')?.focus({ preventScroll: true })
  } else if (ended.value) {
    // The button is gone, which would drop keyboard users back to the top of the page.
    end.value?.focus({ preventScroll: true })
  }
}

const { user } = useSession()
const picked = ref(null)
const actionFor = win => winAction(win, user.value.accountId)
</script>

<template>
  <div class="mt-6">
    <WinsPanel v-model:group-by="groupBy" v-model:chosen="chosen" :with-heroes="byRole" :hero="hero" :player="player" :total="wins.length" :groups="groups" @filter="filter" />

    <section class="mt-8" aria-label="Pro wins">
      <div class="mb-2 flex min-h-11 items-center justify-between gap-3">
        <SectionTitle :icon="Trophy" title="Learn from the pros" class="mb-0! min-w-0" />
        <button v-if="wins.length && !ended" type="button" class="ghost-button min-h-11 shrink-0" :aria-disabled="loading" @click="loadMore">
          <span class="text-sm font-bold">Load more</span>
          <span v-if="loading" class="size-4 animate-spin rounded-full border-2 border-[var(--accent)]/20 border-t-[var(--accent)]" aria-hidden="true"></span>
          <ChevronDown v-else :size="16" aria-hidden="true" />
        </button>
      </div>
      <p class="max-w-2xl text-sm leading-6 muted">Pick a win to compare it with your own match.</p>
      <template v-if="wins.length">
        <p class="text-sm leading-6 text-[#edf0e9]" :class="(added !== 0 || ended || loading) && 'sr-only'" aria-live="polite">{{ news }}</p>
        <p v-if="error" class="text-sm leading-6 text-[#e9a293]" role="alert">Couldn’t load more wins. {{ error }}</p>
        <p v-else-if="ended" ref="end" tabindex="-1" class="text-sm leading-6 outline-none muted">That’s every win we have.<template v-if="!player"> Search for a pro to look further back.</template></p>
      </template>

      <div class="mt-4">
        <WinsCards v-if="wins.length" ref="cards" :wins="shown" :action-for="actionFor" @select="picked = $event" />
        <div v-else-if="loading" class="grid gap-4 sm:grid-cols-2" role="status">
          <div v-for="slot in 4" :key="slot" class="v-panel h-44 animate-pulse motion-reduce:animate-none"></div>
          <span class="sr-only">Loading pro wins…</span>
        </div>
        <ProfileMessage v-else-if="error" :icon="WifiOff" title="Pro wins are unavailable" :text="error" compact role="alert">
          <button type="button" class="ghost-button" @click="more"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
        </ProfileMessage>
        <ProfileMessage v-else-if="!ended" :icon="SearchX" title="No wins found yet" :text="`No ${name} wins match this search so far.`" compact role="status">
          <button type="button" class="ghost-button" @click="more"><span class="text-sm font-bold">Look further back</span></button>
        </ProfileMessage>
        <ProfileMessage v-else-if="filtered" :icon="SearchX" title="No wins found" :text="`No ${name} wins match this search.`" compact role="status">
          <button type="button" class="ghost-button" @click="filter({ hero: null, player: null })"><span class="text-sm font-bold">Clear search</span></button>
        </ProfileMessage>
        <ProfileMessage v-else :icon="Hourglass" title="No pro wins yet" :text="`We’re still collecting recent wins as ${name}. Check back later, or search for a pro to look further back.`" compact />
      </div>
      <MatchPickerModal :win="picked" :account-id="user.accountId" :learning-id="path.learningId" @close="picked = null" />
    </section>
  </div>
</template>
