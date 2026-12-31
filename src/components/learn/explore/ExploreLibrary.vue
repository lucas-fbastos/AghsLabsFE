<script setup>
import { reactive } from 'vue'
import { ChevronDown } from '@lucide/vue'
import CollapseBody from '../../ui/CollapseBody.vue'
import WinsCards from '../wins/WinsCards.vue'
import GroupMark from './GroupMark.vue'

/** Cards under a search bar, in one section per group that can be closed. */
defineProps({
  wins: { type: Array, required: true },
  /** From `groupWins`; empty when not grouped. */
  groups: { type: Array, required: true },
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])

const closed = reactive(new Set())
const toggle = key => closed.has(key) ? closed.delete(key) : closed.add(key)
</script>

<template>
  <div>
    <slot name="search" />
    <div v-if="$slots.filters || $slots.toggle" class="mt-2 flex flex-wrap items-center justify-between gap-3">
      <slot name="filters" />
      <slot name="toggle" />
    </div>

    <div v-if="groups.length" class="mt-4">
      <section v-for="group in groups" :key="group.key" class="border-b border-white/10" :aria-label="group.label">
        <button type="button" class="group-head" :aria-expanded="!closed.has(group.key)" @click="toggle(group.key)">
          <GroupMark :group="group" />
          <span class="display-font min-w-0 truncate text-xl text-[#f4f1e7]">{{ group.label }}</span>
          <span class="ml-auto shrink-0 text-xs text-[#aab4b1]">{{ group.wins.length }} {{ group.wins.length === 1 ? 'win' : 'wins' }}</span>
          <ChevronDown :size="18" class="shrink-0 text-[var(--accent-bright)] transition-transform duration-300 motion-reduce:transition-none" :class="!closed.has(group.key) && 'rotate-180'" aria-hidden="true" />
        </button>
        <CollapseBody :open="!closed.has(group.key)">
          <WinsCards :wins="group.wins" :action-for="actionFor" class="px-1 pt-3 pb-6" @select="$emit('select', $event)" />
        </CollapseBody>
      </section>
    </div>
    <WinsCards v-else-if="wins.length" :wins="wins" :action-for="actionFor" class="mt-6" @select="$emit('select', $event)" />

    <div class="mt-6"><slot name="more" /></div>
  </div>
</template>

<style scoped>
.group-head {
  display: flex;
  width: 100%;
  min-height: 3.5rem;
  align-items: center;
  gap: .75rem;
  padding: .5rem .25rem;
  text-align: left;
}

.group-head:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -2px;
}
</style>
