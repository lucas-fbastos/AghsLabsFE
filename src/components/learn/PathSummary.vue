<script setup>
import { computed } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ProWins from './ProWins.vue'
import ProWinsExplorer from './ProWinsExplorer.vue'
import SummaryBand from './summary/SummaryBand.vue'
import SummaryStrip from './summary/SummaryStrip.vue'
import SummaryTitle from './summary/SummaryTitle.vue'
import { useVariant } from '../../composables/useVariant.js'
import { describePath } from '../../lib/learn.js'

const props = defineProps({
  path: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])

const DESIGNS = [
  { key: 'a', name: 'Strip', component: SummaryStrip },
  { key: 'b', name: 'Title', component: SummaryTitle },
  { key: 'c', name: 'Band', component: SummaryBand },
]
const { variant, index, cycle } = useVariant('learn-summary', DESIGNS, 'summary')

const choice = computed(() => describePath(props.path))
</script>

<template>
  <div>
    <component :is="variant.component" :choice="choice" :busy="busy" @stop="$emit('stop')" />
    <!-- Its button sits below the matches, so nothing comes between them and the header. -->
    <ProWins :path="path" :name="choice.name">
      <VariantSwitcher label="Summary" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </ProWins>
    <!-- Each path starts its own search. -->
    <ProWinsExplorer :key="path.learningId" :path="path" :name="choice.name" />
  </div>
</template>
