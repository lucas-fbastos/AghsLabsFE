<script setup>
import { computed } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ProWins from './ProWins.vue'
import SummaryCard from './summary/SummaryCard.vue'
import SummaryTicket from './summary/SummaryTicket.vue'
import SummaryChecklist from './summary/SummaryChecklist.vue'
import { useVariant } from '../../composables/useVariant.js'
import { roleByKey } from '../../lib/learn.js'

const props = defineProps({ path: { type: Object, required: true } })
defineEmits(['change'])

const DESIGNS = [
  { key: 'a', name: 'Card', component: SummaryCard },
  { key: 'b', name: 'Ticket', component: SummaryTicket },
  { key: 'c', name: 'Checklist', component: SummaryChecklist },
]
const { variant, index, cycle } = useVariant('learn-summary', DESIGNS, 'summary')

const choice = computed(() => {
  if (props.path.type === 'hero') {
    return { name: props.path.hero.localizedName, kind: 'Hero', hero: props.path.hero }
  }
  const role = roleByKey(props.path.role)
  return { name: role.label, kind: `Position ${role.position}`, hero: role.heroes[0] }
})
</script>

<template>
  <div>
    <component :is="variant.component" :choice="choice" @change="$emit('change')" />
    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Summary" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
    <ProWins :path="path" :name="choice.name" />
  </div>
</template>
