<script setup>
import { ref } from 'vue'
import { ChevronDown, Info } from '@lucide/vue'
import CollapseBody from '../ui/CollapseBody.vue'

defineProps({ notes: { type: Array, required: true }, label: { type: String, default: 'Partial data' } })
const open = ref(false)
</script>

<template>
  <div v-if="notes.length">
    <button
      type="button"
      class="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e7b451]/35 bg-[#e7b451]/10 px-4 text-xs font-bold text-[#e7c477] focus-visible:outline-2 focus-visible:outline-[#e7c477]"
      :aria-expanded="open"
      @click="open = !open"
    >
      <Info :size="15" aria-hidden="true" />{{ label }}
      <ChevronDown :size="14" class="transition-transform motion-reduce:transition-none" :class="open && 'rotate-180'" aria-hidden="true" />
    </button>
    <CollapseBody :open="open">
      <ul class="grid gap-1 pt-2 text-xs leading-5 text-[#d1c7ad]"><li v-for="note in notes" :key="note">{{ note }}</li></ul>
    </CollapseBody>
  </div>
</template>
