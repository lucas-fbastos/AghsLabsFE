<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import { Search } from '@lucide/vue'
import GroupMark from './GroupMark.vue'
import { useHeroRoster } from '../../../composables/useHeroRoster.js'
import { api } from '../../../lib/api.js'
import { displayName } from '../../../lib/dota.js'

/** Suggests heroes and pros. The text itself is never searched for; one of the suggestions has to be picked. */
const props = defineProps({
  withHeroes: { type: Boolean, required: true },
})
/** `{ hero }` or `{ player }`. */
const emit = defineEmits(['select'])

const MIN_LENGTH = 2
const MAX_LENGTH = 64
const MAX_HEROES = 5

const id = `wins-search-${useId()}`
const query = ref('')
const text = computed(() => query.value.trim())
const open = ref(false)
const active = ref(0)

const roster = props.withHeroes ? useHeroRoster() : null
const heroes = computed(() => {
  if (!roster || text.value.length < MIN_LENGTH) return []
  const typed = text.value.toLowerCase()
  const startsWith = hero => hero.localizedName.toLowerCase().startsWith(typed)
  return [...roster.filtered.value].sort((a, b) => startsWith(b) - startsWith(a)).slice(0, MAX_HEROES)
})

const pros = ref([])
const loading = ref(false)
const error = ref('')
let timer
let controller

watch(text, (value) => {
  clearTimeout(timer)
  controller?.abort()
  if (roster) roster.query.value = value
  pros.value = []
  error.value = ''
  active.value = 0
  loading.value = value.length >= MIN_LENGTH
  open.value = loading.value
  if (loading.value) timer = setTimeout(() => findPros(value), 300)
})

async function findPros(value) {
  const { signal } = controller = new AbortController()
  try {
    pros.value = await api.playerSearch(value, 'pro', signal)
  } catch (err) {
    if (signal.aborted) return
    error.value = err.message
  }
  if (!signal.aborted) loading.value = false
}
onBeforeUnmount(() => {
  clearTimeout(timer)
  controller?.abort()
})

const sections = computed(() => {
  const heroOptions = heroes.value.map((hero, index) => ({
    index, key: `hero-${hero.id}`, label: hero.localizedName, group: { hero }, choice: { hero },
  }))
  const proOptions = pros.value.map((player, index) => ({
    index: heroOptions.length + index,
    key: `pro-${player.accountId}`,
    label: displayName(player),
    note: player.teamName,
    group: { player },
    choice: { player },
  }))
  return [{ name: 'Heroes', options: heroOptions }, { name: 'Pro players', options: proOptions }].filter(section => section.options.length)
})
const options = computed(() => sections.value.flatMap(section => section.options))
const expanded = computed(() => open.value && options.value.length > 0)
const optionId = index => `${id}-option-${index}`

const status = computed(() => {
  if (text.value.length < MIN_LENGTH) return 'Type at least two characters.'
  if (error.value) return error.value
  if (loading.value) return 'Searching…'
  const count = options.value.length
  return count ? `${count} ${count === 1 ? 'suggestion' : 'suggestions'}.` : 'Nothing matches that name.'
})

function pick(option) {
  query.value = ''
  open.value = false
  emit('select', option.choice)
}

function move(step) {
  if (!options.value.length) return
  if (!open.value) open.value = true
  else active.value = (active.value + step + options.value.length) % options.value.length
  document.getElementById(optionId(active.value))?.scrollIntoView({ block: 'nearest' })
}

function onEnter() {
  if (expanded.value) pick(options.value[active.value])
}
</script>

<template>
  <div class="relative">
    <label :for="id" class="sr-only">{{ withHeroes ? 'Hero or pro player' : 'Pro player' }}</label>
    <div class="search-box">
      <Search :size="19" class="shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
      <input
        :id="id"
        v-model="query"
        type="search"
        autocomplete="off"
        spellcheck="false"
        :maxlength="MAX_LENGTH"
        :placeholder="withHeroes ? 'Hero or pro player' : 'Pro player'"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="expanded"
        :aria-controls="`${id}-list`"
        :aria-activedescendant="expanded ? optionId(active) : undefined"
        :aria-describedby="`${id}-status`"
        @focus="open = true"
        @blur="open = false"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="onEnter"
        @keydown.esc="open = false"
      />
      <span v-if="loading" class="size-4 shrink-0 animate-spin rounded-full border-2 border-[var(--accent)]/20 border-t-[var(--accent)]" aria-hidden="true"></span>
    </div>
    <p :id="`${id}-status`" class="mt-1.5 min-h-5 text-xs" :class="error ? 'text-[#e9a293]' : 'muted'" aria-live="polite">{{ status }}</p>

    <!-- Pressing an option must not take focus from the input, which would close the list first. -->
    <div v-show="expanded" :id="`${id}-list`" class="suggestions" role="listbox" aria-label="Suggestions" @mousedown.prevent>
      <div v-for="section in sections" :key="section.name" role="group" :aria-label="section.name">
        <p class="px-3 pt-2 pb-1 text-xs font-bold text-[#aab4b1]" aria-hidden="true">{{ section.name }}</p>
        <div
          v-for="option in section.options"
          :id="optionId(option.index)"
          :key="option.key"
          role="option"
          class="suggestion"
          :aria-selected="active === option.index"
          @mousemove="active = option.index"
          @click="pick(option)"
        >
          <GroupMark :group="option.group" />
          <span class="min-w-0">
            <span class="block truncate text-sm font-bold text-[#f1f1eb]">{{ option.label }}</span>
            <span v-if="option.note" class="block truncate text-xs text-[#aab4b1]">{{ option.note }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  align-items: center;
  gap: .75rem;
  min-height: 3rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, .16);
  border-radius: .75rem;
  background: #08070c;
}

.search-box:focus-within {
  border-color: var(--accent-bright);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

/* 16px, or iPhones zoom in on focus. */
.search-box input {
  min-width: 0;
  flex: 1;
  background: transparent;
  color: #fff;
  font-size: 1rem;
  outline: none;
}

.search-box input::placeholder {
  color: #8d9893;
}

.suggestions {
  position: absolute;
  z-index: 20;
  top: 3.25rem;
  right: 0;
  left: 0;
  max-height: 20rem;
  overflow-y: auto;
  padding: .35rem;
  border: 1px solid var(--accent-border);
  border-radius: .75rem;
  background: #120e1a;
  box-shadow: 0 16px 40px #000;
}

.suggestion {
  display: flex;
  min-height: 3rem;
  align-items: center;
  gap: .75rem;
  padding: .35rem .75rem;
  border-radius: .5rem;
  cursor: pointer;
}

.suggestion[aria-selected='true'] {
  background: #2f153a;
}
</style>
