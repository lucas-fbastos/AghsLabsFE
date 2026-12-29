<script setup>
import { RefreshCw } from '@lucide/vue'
import SectionHeader from '../components/SectionHeader.vue'
import HeroCards from '../components/heroes/HeroCards.vue'
import HeroFilters from '../components/heroes/HeroFilters.vue'
import { useHeroRoster } from '../composables/useHeroRoster.js'

const { filtered, loading, error, query, attribute, load } = useHeroRoster()
</script>

<template>
  <main class="subtle-grid min-h-screen overflow-x-clip pt-31.25 pb-20">
    <div class="site-container">
      <SectionHeader kicker="Know your heroes" title="The hero roster"
                     description="Explore the heroes available through the Aghs Labs API. Search by name or narrow the roster by primary attribute."/>
      <HeroFilters v-model:query="query" v-model:attribute="attribute" />
      <div v-if="loading" class="py-20 text-center text-sm muted">Loading hero roster...</div>
      <div v-else-if="error" class="glass rounded-xl p-8 text-center"><p>{{ error }}</p>
        <button class="ghost-button mt-5 text-xs" @click="load">
          <RefreshCw :size="15"/>
          Retry
        </button>
      </div>
      <template v-else><p class="mb-4 text-xs muted">{{ filtered.length }} heroes</p>
        <HeroCards v-if="filtered.length" readonly :heroes="filtered" />
        <div v-else class="panel rounded-xl p-10 text-center text-sm muted">No heroes match your search.</div>
      </template>
    </div>
  </main>
</template>
