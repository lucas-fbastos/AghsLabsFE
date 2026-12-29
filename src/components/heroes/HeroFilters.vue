<script setup>
import { Search } from '@lucide/vue'
import { ATTRIBUTES } from '../../lib/dota.js'

const query = defineModel('query', { type: String, default: '' })
const attribute = defineModel('attribute', { type: String, default: 'any' })
const OPTIONS = [{ key: 'any', label: 'All heroes' }, ...ATTRIBUTES]
</script>

<template>
  <div class="panel mb-6 flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
    <label class="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-black/30 px-4 py-3 focus-within:border-[var(--accent)] lg:max-w-md">
      <Search :size="18" class="gold shrink-0" aria-hidden="true" />
      <span class="sr-only">Search heroes</span>
      <input v-model="query" type="search" autocomplete="off" placeholder="Search heroes..." class="min-w-0 flex-1 bg-transparent text-white outline-none" />
    </label>
    <div class="flex flex-wrap gap-2" role="group" aria-label="Primary attribute">
      <button
        v-for="option in OPTIONS"
        :key="option.key"
        type="button"
        class="min-h-11 rounded-full border px-3.5 transition"
        :class="attribute === option.key ? 'border-[#d946ff] bg-[#d946ff]/15 text-[#d946ff]' : 'border-white/10 text-[#aeb9af] hover:border-white/30'"
        :aria-pressed="attribute === option.key"
        @click="attribute = option.key"
      >
        <span class="text-xs font-semibold">{{ option.label }}</span>
      </button>
    </div>
  </div>
</template>
