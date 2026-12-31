<script setup>
import { computed } from 'vue'
import ProWins from './ProWins.vue'
import SummaryStrip from './summary/SummaryStrip.vue'
import { describePath } from '../../lib/learn.js'

const props = defineProps({
  path: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])

const choice = computed(() => describePath(props.path))
</script>

<template>
  <div>
    <SummaryStrip :choice="choice" :busy="busy" @stop="$emit('stop')" />
    <!-- Each path starts its own search. -->
    <ProWins :key="path.learningId" :path="path" :name="choice.name" />
  </div>
</template>
