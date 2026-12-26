<script setup>
import {computed, ref, watch, onBeforeUnmount} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft, Coins, Crosshair, HeartPulse, RefreshCw, Shield, Swords, Trophy} from '@lucide/vue'
import {api} from '../lib/api.js'
import {repeatedItemsFromMatch, compact, displayName} from '../lib/dota.js'
import ScoreHero from '../components/ScoreHero.vue'
import TeamTable from '../components/TeamTable.vue'
import HotItems from '../components/HotItems.vue'
import MvpPodium from '../components/mvp/MvpPodium.vue'
import StatIcon from '../components/ui/StatIcon.vue'

const route = useRoute()
const match = ref(null)
const loading = ref(true)
const error = ref('')
let controller

async function load() {
  controller?.abort()
  const requestController = new AbortController()
  controller = requestController
  loading.value = true
  error.value = ''
  match.value = null
  try {
    const result = await api.match(route.params.id, requestController.signal)
    match.value = result
  } catch (err) {
    if (err.name !== 'AbortError') error.value = err.message
  } finally {
    if (!requestController.signal.aborted) loading.value = false
  }
}

watch(() => route.params.id, load, {immediate: true})
onBeforeUnmount(() => controller?.abort())

const radiant = computed(() => [...(match.value?.radiantTeam || [])].sort((a, b) => (b.kills || 0) - (a.kills || 0)))
const dire = computed(() => [...(match.value?.direTeam || [])].sort((a, b) => (b.kills || 0) - (a.kills || 0)))
const scoreboards = computed(() => {
  const teams = [
    {side: 'Radiant', name: match.value?.radiantName, players: radiant.value},
    {side: 'Dire', name: match.value?.direName, players: dire.value},
  ]
  return match.value?.radiantWin ? teams : teams.reverse()
})
const allPlayers = computed(() => [...radiant.value, ...dire.value])
const hotItems = computed(() => match.value ? repeatedItemsFromMatch(match.value) : [])
const damageTakenTotal = player => {
  const values = Object.values(player?.damageTaken || {}).map(Number).filter(Number.isFinite)
  return values.length ? values.reduce((total, value) => total + value, 0) : null
}
const netWorthEstimate = player => player.netWorth ?? (player.gold || 0) + (player.goldSpent || 0)

const HIGHLIGHTS = [
  {title: 'Most kills', icon: Swords, value: player => player.kills, format: String},
  {title: 'Most damage', icon: Crosshair, value: player => player.heroDamage},
  {title: 'Top healer', icon: HeartPulse, value: player => player.heroHeal},
  {title: 'Top tank', icon: Shield, value: damageTakenTotal},
  {title: 'Richest', icon: Coins, value: netWorthEstimate},
]
// A highlight nobody has data for (common in unparsed matches) is left out.
const highlights = computed(() => HIGHLIGHTS.flatMap(({title, icon, value, format = compact}) => {
  const best = allPlayers.value.filter(player => value(player)).sort((a, b) => value(b) - value(a))[0]
  return best ? [{icon, value: format(value(best)), label: `${title}: ${displayName(best)}`}] : []
}))
</script>

<template>
  <main class="subtle-grid min-h-screen overflow-x-clip pt-29 pb-20">
    <div class="site-container">
      <RouterLink to="/"
                  class="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-[#d946ff] hover:text-[#d946ff]">
        <ArrowLeft :size="15"/>
        New search
      </RouterLink>
      <div v-if="loading" class="grid min-h-[55vh] place-items-center">
        <div class="text-center">
          <div
              class="mx-auto mb-5 size-10 animate-spin rounded-full border-2 border-[#d946ff]/20 border-t-[#d946ff]"></div>
          <p class="eyebrow">Retrieving match data</p>
          <p class="mt-2 text-sm muted">Decoding the battlefield...</p></div>
      </div>
      <div v-else-if="error" class="glass mx-auto mt-20 max-w-xl rounded-2xl p-10 text-center"><p class="eyebrow">Match
        unavailable</p>
        <h1 class="display-font mt-3 text-3xl">We couldn't load this match.</h1>
        <p class="mt-4 text-sm leading-7 muted">{{ error }}</p>
        <button class="primary-button mt-7" type="button" @click="load">
          <RefreshCw :size="16"/>
          Try again
        </button>
      </div>
      <template v-else-if="match">
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><p class="eyebrow">After action report</p>
            <h1 class="display-font mt-2 text-3xl sm:text-4xl">Match overview</h1></div>
          <p class="text-xs muted">Data from Aghs Labs API · Match #{{ match.matchId }}</p></div>
        <section
            class="winner-banner mb-5 flex flex-col items-center justify-center gap-3 rounded-2xl px-5 py-8 text-center sm:py-10"
            :class="match.radiantWin ? 'radiant-bg' : 'dire-bg'" aria-label="Match winner">
          <span class="grid size-14 place-items-center rounded-xl border border-white/20 bg-black/30"
                :class="match.radiantWin ? 'radiant-text' : 'dire-text'" aria-hidden="true"><Trophy :size="28"/></span>
          <div><p class="text-xs font-bold uppercase tracking-[.24em] muted">Match winner</p>
            <p class="winner-title mt-2" :class="match.radiantWin ? 'radiant-text' : 'dire-text'">The
              {{ match.radiantWin ? 'Radiant' : 'Dire' }}</p></div>
        </section>
        <ScoreHero :match="match"/>
        <div class="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-10">
          <MvpPodium :players="allPlayers" kind="core"/>
          <MvpPodium :players="allPlayers" kind="support"/>
        </div>
        <section v-if="highlights.length" class="panel mt-10 grid grid-cols-1 gap-4 rounded-2xl p-5 min-[420px]:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none" style="--stat-accent: #ea73ff" aria-label="Match highlights">
          <StatIcon v-for="highlight in highlights" :key="highlight.label" v-bind="highlight"/>
        </section>
        <div class="mt-12 mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p class="eyebrow">The breakdown</p>
            <h2 class="display-font mt-1 text-3xl">Team scoreboards</h2></div>
          <span class="text-xs muted">Stats, heroes, and final item builds</span></div>
        <div class="grid gap-5">
          <TeamTable
            v-for="team in scoreboards"
            :key="team.side"
            :players="team.players"
            :side="team.side"
            :name="team.name"
          />
        </div>
        <HotItems :items="hotItems"/>
      </template>
    </div>
  </main>
</template>
