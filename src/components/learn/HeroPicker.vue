<script setup>
import { ref } from 'vue'
import { RefreshCw } from '@lucide/vue'
import HeroCards from '../heroes/HeroCards.vue'
import HeroFilters from '../heroes/HeroFilters.vue'
import ConfirmBar from './ConfirmBar.vue'
import { useHeroRoster } from '../../composables/useHeroRoster.js'

const props = defineProps({ initial: { type: Object, default: null } })
defineEmits(['confirm'])

const { filtered, loading, error, query, attribute, load } = useHeroRoster()
const selected = ref(props.initial)
</script>

<template>
  <div>
    <HeroFilters v-model:query="query" v-model:attribute="attribute" />

    <div v-if="loading" class="grid min-h-60 place-items-center" role="status">
      <span class="size-8 animate-spin rounded-full border-2 border-[var(--accent)]/20 border-t-[var(--accent)]" aria-hidden="true"></span>
      <span class="sr-only">Loading heroes…</span>
    </div>
    <div v-else-if="error" class="v-panel p-6 text-center" role="alert">
      <p class="text-sm leading-6 text-[#e9a293]">{{ error }}</p>
      <button type="button" class="ghost-button mt-4" @click="load"><RefreshCw :size="16" aria-hidden="true" /> Try again</button>
    </div>
    <template v-else>
      <HeroCards v-if="filtered.length" :heroes="filtered" :selected-id="selected?.id" @select="selected = $event" />
      <p v-else class="v-panel p-8 text-center text-sm muted">No heroes match your search.</p>
    </template>

    <ConfirmBar :name="selected?.localizedName" @confirm="$emit('confirm', selected)" />
  </div>
</template>
