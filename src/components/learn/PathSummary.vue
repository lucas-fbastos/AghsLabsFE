<script setup>
import { computed } from 'vue'
import ProWins from './ProWins.vue'
import SummaryCard from './SummaryCard.vue'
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
    <SummaryCard :choice="choice" :busy="busy" @stop="$emit('stop')" />
    <ProWins :path="path" :name="choice.name" />
  </div>
</template>
