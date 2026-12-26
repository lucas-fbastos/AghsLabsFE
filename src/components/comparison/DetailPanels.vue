<script setup>
import { motion } from 'motion-v'
import { PANEL_REVEAL, SETTLED, revealTransition } from '../../lib/motion.js'
import CollapsePanel from '../ui/CollapsePanel.vue'

defineProps({ sections: { type: Array, required: true } })
const startsOpen = id => id === 'stats' || id === 'farm'
</script>

<template>
  <div class="grid items-start gap-3 lg:grid-cols-2">
    <motion.div
      v-for="(section, index) in sections"
      :key="section.id"
      class="v-panel min-w-0 px-4 py-2 sm:px-5 lg:last:odd:col-span-2"
      :initial="PANEL_REVEAL"
      :animate="SETTLED"
      :transition="revealTransition(index * 0.07)"
    >
      <CollapsePanel :title="section.title" :icon="section.icon" :open="startsOpen(section.id)">
        <component :is="section.component" v-bind="section.props" />
      </CollapsePanel>
    </motion.div>
  </div>
</template>
