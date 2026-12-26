<script setup>
import { computed } from 'vue'
import { motion } from 'motion-v'
import AnimatedNumber from './AnimatedNumber.vue'

const props = defineProps({ row: { type: Object, required: true } })

const share = (value) => {
  const max = Math.max(props.row.left, props.row.right, 0)
  return max ? Math.max(value, 0) / max : 0
}
const sides = computed(() => ['left', 'right'].map(side => ({
  side,
  share: share(props.row[side]),
  dimmed: props.row.leader !== side && props.row.leader !== 'tie',
})))
</script>

<template>
  <div class="versus-bar">
    <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <AnimatedNumber :value="row.left" :format="row.format" class="font-bold tabular-nums" :class="sides[0].dimmed ? 'text-sm muted' : 'text-lg text-[var(--player-left)]'" />
      <span class="flex items-center gap-1.5 text-xs text-[#c5cec8]"><component :is="row.icon" :size="15" aria-hidden="true" />{{ row.label }}</span>
      <AnimatedNumber :value="row.right" :format="row.format" class="text-right font-bold tabular-nums" :class="sides[1].dimmed ? 'text-sm muted' : 'text-lg text-[var(--player-right)]'" />
    </div>
    <div class="mt-1 grid grid-cols-2 gap-1" aria-hidden="true">
      <div v-for="item in sides" :key="item.side" class="versus-track" :class="`versus-track-${item.side}`">
        <motion.span
          class="versus-fill"
          :style="{ transformOrigin: item.side === 'left' ? 'right' : 'left', background: `var(--player-${item.side})`, opacity: item.dimmed ? 0.4 : 1 }"
          :initial="{ scaleX: 0 }"
          :while-in-view="{ scaleX: item.share }"
          :in-view-options="{ once: true }"
          :transition="{ duration: 0.7, ease: 'easeOut' }"
        />
      </div>
    </div>
  </div>
</template>
