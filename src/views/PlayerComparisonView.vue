<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, RefreshCw, Scale } from '@lucide/vue'
import { api } from '../lib/api.js'
import { chosenPairFrom, overviewNotes } from '../lib/comparison.js'
import { useMatchParse } from '../composables/useMatchParse.js'
import MatchPairCard from '../components/MatchPairCard.vue'
import ComparisonHeader from '../components/comparison/ComparisonHeader.vue'
import HeroPoolStrip from '../components/comparison/HeroPoolStrip.vue'
import PairDetails from '../components/comparison/PairDetails.vue'
import PartialDataChip from '../components/comparison/PartialDataChip.vue'

const route = useRoute()
const overview = ref(null)
const loading = ref(true)
const error = ref('')
const expandedKey = ref('')
const detailStates = reactive(new Map())
const { jobs: parseJobs, start: requestParse, reset: resetParses } = useMatchParse(refreshMatch)
let overviewController
let detailController
let activeDetailKey = ''

const leftId = computed(() => String(route.params.leftId || ''))
const rightId = computed(() => String(route.params.rightId || ''))
const leftName = computed(() => overview.value?.leftPlayer?.personaName || 'Player one')
const rightName = computed(() => overview.value?.rightPlayer?.personaName || 'Player two')
/** Set when the address names one match of each player; the page then shows only that pair. */
const chosen = computed(() => chosenPairFrom(route.query))
const learnLink = computed(() => ({
  path: '/learn',
  query: /^\d+$/.test(route.query.learning) ? { learning: route.query.learning } : {},
}))
const playersLink = computed(() => overview.value && !overview.value.rightPlayer?.pro
  ? '/players?opponent=friend'
  : '/players')
const noPairsMessage = computed(() => {
  const names = [
    !overview.value?.leftCandidateCount && leftName.value,
    !overview.value?.rightCandidateCount && rightName.value,
  ].filter(Boolean)
  return names.length
    ? `No usable recent matches were found for ${names.join(' or ')}. Their match data may be private, or they may not have played recently.`
    : 'The players have recent activity, but the current candidate window did not produce a complete comparison pair.'
})
const pairsTitle = computed(() => {
  if (!chosen.value) return 'Closest matches'
  return overview.value?.rightPlayer?.pro ? 'Your match and the pro’s' : 'Chosen matches'
})
const pairs = computed(() => overview.value?.pairs || [])
const pairKey = pair => `${pair.left?.matchId}:${pair.left?.playerSlot}-${pair.right?.matchId}:${pair.right?.playerSlot}`

const notes = computed(() => overviewNotes(overview.value?.warnings, leftName.value, rightName.value))

function detailState(pair) {
  return detailStates.get(pairKey(pair)) || { loading: false, error: '', data: null }
}

async function loadOverview() {
  overviewController?.abort()
  detailController?.abort()
  resetParses()
  const requestController = new AbortController()
  overviewController = requestController
  overview.value = null
  expandedKey.value = ''
  detailStates.clear()
  loading.value = true
  error.value = ''

  if (!/^\d+$/.test(leftId.value) || !/^\d+$/.test(rightId.value)) {
    error.value = 'Both player IDs must be numeric.'
    loading.value = false
    return
  }
  if (leftId.value === rightId.value) {
    error.value = 'Choose two different player accounts to compare.'
    loading.value = false
    return
  }

  try {
    if (chosen.value) await loadChosenPair(chosen.value, requestController.signal)
    else {
      overview.value = await api.playerComparison(leftId.value, rightId.value, {
        candidateLimit: 30,
        pairLimit: 10,
      }, requestController.signal)
    }
  } catch (err) {
    if (err.name !== 'AbortError') error.value = err.message
  } finally {
    if (!requestController.signal.aborted) loading.value = false
  }
}

/** Builds the same overview from the pair alone, opened and with its details in place. */
async function loadChosenPair(ids, signal) {
  const [profiles, details, heroes] = await Promise.all([
    api.comparisonProfiles(leftId.value, rightId.value, signal),
    api.matchComparison({ leftPlayerId: leftId.value, rightPlayerId: rightId.value, ...ids }, signal),
    // Only for the names and pictures, so the comparison works without them.
    api.heroes(signal).catch(() => []),
  ])
  const side = (summary) => {
    const hero = heroes.find(({ id }) => id === summary.heroId)
    return { ...summary, heroName: hero?.localizedName, heroImage: hero?.image }
  }
  const pair = { left: side(details.left), right: side(details.right), deepComparisonAvailable: details.deepComparisonAvailable }
  const key = pairKey(pair)
  detailStates.set(key, reactive({ loading: false, error: '', data: details, stale: false }))
  if (pair.deepComparisonAvailable) expandedKey.value = key
  overview.value = { leftPlayer: profiles.left, rightPlayer: profiles.right, pairs: [pair] }
}

async function loadDetails(pair, force = false) {
  const key = pairKey(pair)
  const existing = detailStates.get(key)
  if (!force && !existing?.stale && (existing?.data || existing?.loading)) return

  detailController?.abort()
  if (activeDetailKey && detailStates.has(activeDetailKey)) {
    detailStates.get(activeDetailKey).loading = false
  }
  const requestController = new AbortController()
  detailController = requestController
  activeDetailKey = key
  const state = existing || reactive({ loading: false, error: '', data: null, stale: false })
  state.loading = true
  state.error = ''
  if (force) state.data = null
  detailStates.set(key, state)

  try {
    state.data = await api.matchComparison({
      leftPlayerId: leftId.value,
      leftMatchId: pair.left.matchId,
      leftSlot: pair.left.playerSlot,
      rightPlayerId: rightId.value,
      rightMatchId: pair.right.matchId,
      rightSlot: pair.right.playerSlot,
    }, requestController.signal)
    state.stale = false
  } catch (err) {
    if (err.name !== 'AbortError') state.error = err.message
  } finally {
    if (!requestController.signal.aborted) state.loading = false
  }
}

/** Reloads the open pair in place; closed pairs load again when they are opened. */
async function refreshMatch(matchId) {
  let openPair
  for (const pair of pairs.value) {
    if (pair.left?.matchId !== matchId && pair.right?.matchId !== matchId) continue
    const key = pairKey(pair)
    if (!detailStates.has(key)) continue
    if (key === expandedKey.value) openPair = pair
    else detailStates.delete(key)
  }
  if (!openPair) return
  detailStates.get(pairKey(openPair)).stale = true
  await loadDetails(openPair)
}

function togglePair(pair) {
  if (!pair.deepComparisonAvailable) return
  const key = pairKey(pair)
  if (expandedKey.value === key) {
    expandedKey.value = ''
    return
  }
  expandedKey.value = key
  loadDetails(pair)
}

watch([leftId, rightId, () => JSON.stringify(chosen.value)], loadOverview, { immediate: true })

onBeforeUnmount(() => {
  overviewController?.abort()
  detailController?.abort()
})
</script>

<template>
  <main class="comparison-page subtle-grid min-h-screen overflow-x-clip pt-29 pb-20">
    <div class="site-container max-w-7xl">
      <RouterLink :to="chosen ? learnLink : playersLink" class="mb-5 inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-[#58a6ff] hover:text-[#9cc8ff]">
        <ArrowLeft :size="15" aria-hidden="true" /> {{ chosen ? 'Back to learning' : 'Change players' }}
      </RouterLink>

      <div v-if="loading" class="grid min-h-[55vh] place-items-center" role="status">
        <div class="text-center">
          <div class="mx-auto mb-5 size-10 animate-spin rounded-full border-2 border-[#58a6ff]/20 border-t-[#58a6ff]"></div>
          <p class="eyebrow comparison-blue">Building comparison</p>
        </div>
      </div>

      <div v-else-if="error" class="glass mx-auto mt-16 max-w-xl rounded-2xl p-8 text-center sm:p-10">
        <p class="eyebrow comparison-blue">Comparison unavailable</p>
        <h1 class="display-font mt-3 text-3xl">We couldn’t compare these players.</h1>
        <p class="mt-4 text-sm leading-7 muted">{{ error }}</p>
        <div class="mt-7 flex flex-wrap justify-center gap-3">
          <button class="primary-button" type="button" @click="loadOverview"><RefreshCw :size="16" aria-hidden="true" /> Try again</button>
          <RouterLink :to="chosen ? learnLink : '/players'" class="ghost-button text-sm">{{ chosen ? 'Back to learning' : 'Choose other players' }}</RouterLink>
        </div>
      </div>

      <template v-else-if="overview">
        <ComparisonHeader :left="overview.leftPlayer" :right="overview.rightPlayer" />
        <PartialDataChip class="mt-4" :notes="notes" label="Notes" />

        <section v-if="!chosen" class="mt-10" aria-labelledby="hero-pools-title">
          <h2 id="hero-pools-title" class="display-font mb-4 text-2xl sm:text-3xl">Recent heroes</h2>
          <div class="grid items-start gap-3 lg:grid-cols-2">
            <HeroPoolStrip :name="leftName" side="left" :aggregates="overview.leftHeroAggregates" />
            <HeroPoolStrip :name="rightName" side="right" :aggregates="overview.rightHeroAggregates" />
          </div>
        </section>

        <section class="mt-10" aria-labelledby="paired-matches-title">
          <h2 id="paired-matches-title" class="display-font mb-4 text-2xl sm:text-3xl">{{ pairsTitle }}</h2>
          <div v-if="pairs.length" class="grid gap-4">
            <MatchPairCard
              v-for="pair in pairs"
              :key="pairKey(pair)"
              :pair="pair"
              :expanded="expandedKey === pairKey(pair)"
              @toggle="togglePair(pair)"
            >
              <template #details>
                <div v-if="detailState(pair).loading && !detailState(pair).data" class="grid min-h-36 place-items-center" role="status">
                  <span class="size-7 animate-spin rounded-full border-2 border-[#58a6ff]/20 border-t-[#58a6ff]" aria-hidden="true"></span>
                  <span class="sr-only">Loading match details…</span>
                </div>
                <div v-else-if="detailState(pair).error" class="p-5 text-center">
                  <p class="text-sm text-[#e9a293]">{{ detailState(pair).error }}</p>
                  <button type="button" class="ghost-button mt-4 text-xs" @click="loadDetails(pair, true)"><RefreshCw :size="14" aria-hidden="true" /> Retry</button>
                </div>
                <PairDetails v-else-if="detailState(pair).data" :comparison="detailState(pair).data" :left-name="leftName" :right-name="rightName" :parse-jobs="parseJobs" @request-parse="requestParse" />
              </template>
            </MatchPairCard>
            <RouterLink v-if="chosen" :to="route.path" class="ghost-button justify-self-start text-sm font-bold">Compare all recent matches</RouterLink>
          </div>
          <div v-else class="v-panel p-10 text-center">
            <Scale :size="28" class="mx-auto text-[#58a6ff]" aria-hidden="true" />
            <h3 class="display-font mt-4 text-2xl">No complete pairs found</h3>
            <p class="mx-auto mt-2 max-w-lg text-sm leading-6 muted">{{ noPairsMessage }}</p>
          </div>
        </section>
      </template>
    </div>
  </main>
</template>
