<script setup>
import { AnimatePresence, motion } from 'motion-v'
import { COLLAPSE_TRANSITION } from '../../lib/motion.js'

defineProps({ open: { type: Boolean, default: false } })
</script>

<template>
  <!-- No `initial="false"` here: it would also switch off entry animations inside the slot. -->
  <AnimatePresence>
    <motion.div
      v-if="open"
      key="body"
      class="overflow-hidden"
      :initial="{ height: 0, opacity: 0 }"
      :animate="{ height: 'auto', opacity: 1 }"
      :exit="{ height: 0, opacity: 0 }"
      :transition="COLLAPSE_TRANSITION"
    >
      <slot />
    </motion.div>
  </AnimatePresence>
</template>
