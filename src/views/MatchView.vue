<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, RefreshCw, Swords } from '@lucide/vue'
import HotItems from '../components/HotItems.vue'
import BannerLineup from '../components/match/banner/BannerLineup.vue'
import BoardTabs from '../components/match/scoreboard/BoardTabs.vue'
import MvpPodium from '../components/mvp/MvpPodium.vue'
import SectionTitle from '../components/profile/SectionTitle.vue'
import { api } from '../lib/api.js'
import { matchTeams, playersBySlot } from '../lib/match.js'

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
    match.value = await api.match(route.params.id, requestController.signal)
  } catch (err) {
    if (err.name !== 'AbortError') error.value = err.message
  } finally {
    if (!requestController.signal.aborted) loading.value = false
  }
}

watch(() => route.params.id, load, { immediate: true })
onBeforeUnmount(() => controller?.abort())

const teams = computed(() => matchTeams(match.value))
const coreMvps = computed(() => playersBySlot(match.value, match.value.insights.coreMvps))
const supportMvps = computed(() => playersBySlot(match.value, match.value.insights.supportMvps))
</script>

<template>
  <main class="subtle-grid min-h-screen overflow-x-clip pt-23 pb-20 sm:pt-29">
    <div class="site-container">
      <RouterLink to="/#find-match" class="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-bright)] sm:mb-4">
        <ArrowLeft :size="16" aria-hidden="true" />New search
      </RouterLink>
      <div v-if="loading" class="grid min-h-[55vh] place-items-center" role="status">
        <div class="text-center">
          <div class="mx-auto mb-5 size-10 animate-spin rounded-full border-2 border-[#d946ff]/20 border-t-[#d946ff]"></div>
          <p class="text-sm muted">Decoding the battlefield...</p>
        </div>
      </div>
      <div v-else-if="error" class="glass mx-auto mt-20 max-w-xl rounded-2xl p-10 text-center" role="alert">
        <h1 class="display-font text-3xl">We couldn't load this match.</h1>
        <p class="mt-4 text-sm leading-7 muted">{{ error }}</p>
        <button class="primary-button mt-7 min-h-12" type="button" @click="load">
          <RefreshCw :size="16" />
          Try again
        </button>
      </div>
      <template v-else-if="match">
        <BannerLineup :match="match" :teams="teams" />
        <div class="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-10">
          <MvpPodium :players="coreMvps" kind="core" />
          <MvpPodium :players="supportMvps" kind="support" />
        </div>
        <section class="mt-12">
          <SectionTitle :icon="Swords" title="Scoreboard" />
          <p v-if="match.insights.highlights.length" class="-mt-2 mb-4 flex items-center gap-2 text-xs muted"><span class="size-2.5 rounded-full bg-[#f5c84c]" aria-hidden="true"></span>Best in the match</p>
          <BoardTabs :teams="teams" />
        </section>
        <HotItems :items="match.insights.repeatedItems" class="mt-12" />
      </template>
    </div>
  </main>
</template>
