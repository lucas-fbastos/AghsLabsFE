<script setup>
import { computed } from 'vue'
import { STAT_METRICS, comparableRows } from '../../../lib/comparison.js'
import CollapsePanel from '../../ui/CollapsePanel.vue'
import VersusBar from '../../ui/VersusBar.vue'

const props = defineProps({ comparison: { type: Object, required: true }, leftName: String, rightName: String })
const rows = computed(() => comparableRows(STAT_METRICS, props.comparison.left, props.comparison.right))
const primary = computed(() => rows.value.filter(row => row.primary))
const secondary = computed(() => rows.value.filter(row => !row.primary))
</script>

<template>
  <div>
    <div class="grid gap-3.5"><VersusBar v-for="row in primary" :key="row.key" :row="row" /></div>
    <CollapsePanel v-if="secondary.length" class="mt-3 border-t border-white/10" title="More stats">
      <div class="grid gap-3.5"><VersusBar v-for="row in secondary" :key="row.key" :row="row" /></div>
    </CollapsePanel>
  </div>
</template>
