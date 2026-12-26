<script setup>
import { useId } from 'vue'
import { ChevronDown } from '@lucide/vue'
import CollapseBody from './CollapseBody.vue'

defineProps({
  title: { type: String, required: true },
  icon: { type: [Object, Function], default: null },
})
const open = defineModel('open', { type: Boolean, default: false })
const bodyId = `collapse-${useId()}`
</script>

<template>
  <section>
    <button
      type="button"
      class="flex min-h-12 w-full items-center gap-3 text-left text-sm font-bold text-[#eef2ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58a6ff]"
      :aria-expanded="open"
      :aria-controls="bodyId"
      @click="open = !open"
    >
      <component :is="icon" v-if="icon" :size="18" class="shrink-0 text-[#58a6ff]" aria-hidden="true" />
      <span class="flex-1">{{ title }}</span>
      <ChevronDown :size="18" class="shrink-0 text-[#58a6ff] transition-transform duration-300 motion-reduce:transition-none" :class="open && 'rotate-180'" aria-hidden="true" />
    </button>
    <div :id="bodyId">
      <CollapseBody :open="open"><div class="pt-3 pb-1"><slot /></div></CollapseBody>
    </div>
  </section>
</template>
