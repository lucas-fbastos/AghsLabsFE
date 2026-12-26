<script setup>
// A row of icons where tapping one shows its name, so nothing depends on hover tooltips.
import { computed, ref } from 'vue'

const props = defineProps({
  /** [{ key, image, name, badge?, marked? }] */
  entries: { type: Array, required: true },
  label: { type: String, required: true },
  scroll: { type: Boolean, default: false },
})
const selected = ref(null)
const broken = ref(new Set())
const caption = computed(() => props.entries.find(entry => entry.key === selected.value)?.name)
const toggle = (key) => { selected.value = selected.value === key ? null : key }
const markBroken = (key) => { broken.value = new Set(broken.value).add(key) }
</script>

<template>
  <div>
    <ul class="flex gap-1.5 p-0.5" :class="scroll ? 'reel overflow-x-auto pb-2' : 'flex-wrap'" :aria-label="label">
      <li v-for="entry in entries" :key="entry.key" class="shrink-0">
        <button
          type="button"
          class="relative grid size-11 place-items-center overflow-hidden rounded-md border bg-black/50 focus-visible:outline-2 focus-visible:outline-[#58a6ff]"
          :class="entry.marked ? 'border-[#e7b451]' : selected === entry.key ? 'border-white/70' : 'border-white/15'"
          :aria-pressed="selected === entry.key"
          @click="toggle(entry.key)"
        >
          <img v-if="entry.image && !broken.has(entry.key)" :src="entry.image" :alt="entry.name" class="h-full w-full object-cover" loading="lazy" @error="markBroken(entry.key)" />
          <span v-else class="px-0.5 text-center text-[.55rem] leading-tight text-white/70">{{ entry.name }}</span>
          <span v-if="entry.badge" class="absolute right-0 bottom-0 rounded-tl bg-black/80 px-1 text-[.6rem] font-bold text-white">{{ entry.badge }}</span>
        </button>
      </li>
    </ul>
    <p class="mt-1 min-h-4 text-xs text-[#c5cec8]" aria-live="polite">{{ caption }}</p>
  </div>
</template>
