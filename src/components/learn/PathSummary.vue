<script setup>
import { computed } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ProWins from './ProWins.vue'
import SummaryCard from './summary/SummaryCard.vue'
import SummaryTicket from './summary/SummaryTicket.vue'
import SummaryChecklist from './summary/SummaryChecklist.vue'
import { useVariant } from '../../composables/useVariant.js'
import { describePath } from '../../lib/learn.js'

const props = defineProps({
  path: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])

const DESIGNS = [
  { key: 'a', name: 'Card', component: SummaryCard },
  { key: 'b', name: 'Ticket', component: SummaryTicket },
  { key: 'c', name: 'Checklist', component: SummaryChecklist },
]
const { variant, index, cycle } = useVariant('learn-summary', DESIGNS, 'summary')

const choice = computed(() => describePath(props.path))
</script>

<template>
  <div>
    <component :is="variant.component" :choice="choice" :busy="busy" @stop="$emit('stop')" />
    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Summary" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
    <ProWins :path="path" :name="choice.name" />
  </div>
</template>
