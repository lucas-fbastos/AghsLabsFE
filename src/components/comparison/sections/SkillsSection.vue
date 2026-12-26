<script setup>
import { computed } from 'vue'
import { imageUrl } from '../../../lib/dota.js'
import IconReel from '../../ui/IconReel.vue'

const props = defineProps({ comparison: { type: Object, required: true }, leftName: String, rightName: String })
const orders = computed(() => [props.comparison.abilityComparison.leftOrder, props.comparison.abilityComparison.rightOrder])
const splitAt = computed(() => {
  const [left, right] = orders.value
  return left.findIndex((ability, index) => right[index] && ability?.name !== right[index]?.name)
})
const reels = computed(() => orders.value.map((order, index) => ({
  side: index ? 'right' : 'left',
  name: index ? props.rightName : props.leftName,
  entries: order.map((ability, step) => ({
    key: String(step),
    name: ability?.name || 'Unknown ability',
    image: imageUrl(ability?.image),
    badge: step + 1,
    marked: step === splitAt.value,
  })),
})))
</script>

<template>
  <div class="grid gap-3">
    <p class="text-xs text-[#c5cec8]">
      <template v-if="splitAt >= 0">First different pick: <b class="text-[#e7c477]">#{{ splitAt + 1 }}</b></template>
      <template v-else>Same order</template>
    </p>
    <div v-for="reel in reels" :key="reel.side" class="min-w-0 border-l-2 pl-3" :style="{ borderColor: `var(--player-${reel.side})` }">
      <IconReel :entries="reel.entries" :label="`${reel.name} skill order`" scroll />
    </div>
  </div>
</template>
