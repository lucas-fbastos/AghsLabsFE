<script setup>
import { ArrowRight, RotateCcw } from '@lucide/vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ResultFoil from './result/ResultFoil.vue'
import ResultSplash from './result/ResultSplash.vue'
import ResultEmblem from './result/ResultEmblem.vue'
import { useVariant } from '../../composables/useVariant.js'

defineProps({
  result: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})
defineEmits(['accept', 'other', 'retake'])

const DESIGNS = [
  { key: 'a', name: 'Foil card', component: ResultFoil },
  { key: 'b', name: 'Splash', component: ResultSplash },
  { key: 'c', name: 'Emblem', component: ResultEmblem },
]
const { variant, index, cycle } = useVariant('learn-result', DESIGNS, 'result')
</script>

<template>
  <div>
    <component :is="variant.component" :role="result.best" :reason="result.reason">
      <p class="mt-3 text-sm leading-6 text-[#d9ddd4]">{{ result.best.summary }}</p>
      <p class="mt-3 text-sm leading-6 muted">Also a good fit: <b class="text-[#edf0e9]">{{ result.runnerUp.label }}</b></p>
    </component>
    <div class="mx-auto mt-6 grid max-w-md gap-2.5">
      <button type="button" class="primary-button w-full" :disabled="busy" @click="$emit('accept')">
        <span class="font-bold">{{ busy ? 'Saving…' : 'Learn this role' }}</span><ArrowRight :size="18" aria-hidden="true" />
      </button>
      <div class="grid grid-cols-2 gap-2.5">
        <button type="button" class="ghost-button justify-center" @click="$emit('other')"><span class="text-sm">Choose another role</span></button>
        <button type="button" class="ghost-button justify-center" @click="$emit('retake')"><RotateCcw :size="16" aria-hidden="true" /><span class="text-sm">Retake quiz</span></button>
      </div>
    </div>
    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Result" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
  </div>
</template>
