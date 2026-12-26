<script setup>
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { clock, farmMetricsFor, leader, signed } from '../../../lib/comparison.js'

const props = defineProps({ comparison: { type: Object, required: true }, leftName: String, rightName: String })
const WIDTH = 320
const HEIGHT = 130
const metrics = computed(() => farmMetricsFor(props.comparison.farmCheckpoints))
const activeKey = ref(metrics.value[0]?.key)
const metric = computed(() => metrics.value.find(item => item.key === activeKey.value) || metrics.value[0])
const points = computed(() => props.comparison.farmCheckpoints
  .filter(point => point.left?.[metric.value.key] != null && point.right?.[metric.value.key] != null)
  .map(point => ({ time: point.timeSeconds, left: point.left[metric.value.key], right: point.right[metric.value.key] })))
const first = computed(() => points.value[0].time)
const last = computed(() => points.value.at(-1).time)
const max = computed(() => Math.max(1, ...points.value.flatMap(point => [point.left, point.right])))
const x = time => ((time - first.value) / Math.max(1, last.value - first.value)) * WIDTH
const y = value => HEIGHT - 4 - (Math.max(0, value) / max.value) * (HEIGHT - 10)
const path = side => points.value.map((point, index) => `${index ? 'L' : 'M'}${x(point.time).toFixed(1)} ${y(point[side]).toFixed(1)}`).join(' ')

const markers = computed(() => {
  const marks = [600, 1200, 1800].map(time => points.value.find(point => point.time === time)).filter(Boolean)
  const end = points.value.at(-1)
  // Skip a marker whose label would collide with the final one.
  return [...marks.filter(point => WIDTH - x(point.time) > WIDTH * 0.2), end].map((point) => {
    const ahead = leader(point.left, point.right)
    return { ...point, ahead, gap: Math.abs(point.left - point.right) }
  })
})
const nameOf = side => side === 'left' ? props.leftName : props.rightName
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-2" role="group" aria-label="Chart metric">
      <button v-for="item in metrics" :key="item.key" type="button" class="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold focus-visible:outline-2" :class="item.key === metric.key ? 'border-[#58a6ff]/60 bg-[#58a6ff]/15 text-white' : 'border-white/10 text-[#99a4a1]'" :aria-pressed="item.key === metric.key" @click="activeKey = item.key">
        <component :is="item.icon" :size="14" aria-hidden="true" />{{ item.label }}
      </button>
    </div>
    <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" class="mt-3 w-full" role="img" :aria-label="`${metric.label} over time for ${leftName} and ${rightName}`">
      <line v-for="marker in markers" :key="marker.time" :x1="x(marker.time)" :x2="x(marker.time)" y1="0" :y2="HEIGHT" stroke="rgba(255,255,255,.12)" stroke-dasharray="3 3" />
      <motion.path v-for="side in ['right', 'left']" :key="`${metric.key}-${side}`" :d="path(side)" fill="none" :stroke="`var(--player-${side})`" stroke-width="2.5" stroke-linejoin="round" :initial="{ pathLength: 0 }" :animate="{ pathLength: 1 }" :transition="{ duration: 0.9, ease: 'easeOut' }" />
    </svg>
    <ul class="relative mt-2 h-10">
      <li v-for="(marker, index) in markers" :key="marker.time" class="absolute whitespace-nowrap" :class="index === markers.length - 1 ? 'right-0 text-right' : '-translate-x-1/2 text-center'" :style="index === markers.length - 1 ? undefined : { left: `${(x(marker.time) / WIDTH) * 100}%` }">
        <p class="text-[.68rem] muted">{{ clock(marker.time) }}</p>
        <p class="text-sm font-bold" :style="{ color: marker.ahead === 'tie' ? '#c5cec8' : `var(--player-${marker.ahead})` }">{{ marker.ahead === 'tie' ? 'Even' : signed(marker.gap, metric.format) }}<span v-if="marker.ahead !== 'tie'" class="sr-only"> for {{ nameOf(marker.ahead) }}</span></p>
      </li>
    </ul>
  </div>
</template>
