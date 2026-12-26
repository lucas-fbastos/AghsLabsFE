<script setup>
import { onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { animate, useInView, useReducedMotion } from 'motion-v'

const props = defineProps({
  value: { type: Number, required: true },
  format: { type: Function, default: value => String(Math.round(value)) },
})

const element = useTemplateRef('element')
const inView = useInView(element, { once: true })
const reduced = useReducedMotion()
const shown = ref(0)
let controls

watch([inView, () => props.value], ([visible, value]) => {
  if (!visible) return
  controls?.stop()
  if (reduced.value) { shown.value = value; return }
  controls = animate(shown.value, value, {
    duration: 0.8,
    ease: 'easeOut',
    onUpdate: (latest) => { shown.value = latest },
    onComplete: () => { shown.value = value },
  })
}, { immediate: true })
onBeforeUnmount(() => controls?.stop())
</script>

<template>
  <span ref="element"><span aria-hidden="true">{{ format(shown) }}</span><span class="sr-only">{{ format(value) }}</span></span>
</template>
