<script setup>
import { motion } from 'motion-v'
import ShinyText from '../../ui/ShinyText.vue'
import { revealTransition } from '../../../lib/motion.js'

defineProps({ role: { type: Object, required: true }, reason: { type: String, required: true } })
</script>

<template>
  <div class="mx-auto max-w-xl text-center">
    <motion.div class="emblem" aria-hidden="true" :initial="{ opacity: 0, rotate: -120, scale: 0.3 }" :animate="{ opacity: 1, rotate: 0, scale: 1 }" :transition="{ ...revealTransition(), duration: 0.8 }">
      <span class="display-font">{{ role.position }}</span>
    </motion.div>
    <h1 class="mt-3">
      <span class="block text-base font-semibold text-white">Your role is{{ ' ' }}</span>
      <motion.span
        class="block text-[clamp(3.2rem,16vw,6rem)]"
        :initial="{ opacity: 0, scale: 2.2 }"
        :animate="{ opacity: 1, scale: 1 }"
        :transition="{ duration: 0.35, delay: 0.6, ease: 'easeIn' }"
      ><ShinyText :delay="1.05">{{ role.label }}</ShinyText></motion.span>
    </h1>
    <p class="mt-3 text-base leading-6 text-white">{{ reason }}</p>
    <slot />
  </div>
</template>

<style scoped>
.emblem {
  position: relative;
  display: grid;
  width: 8rem;
  height: 8rem;
  margin-inline: auto;
  place-items: center;
  background: linear-gradient(150deg, #ea73ff, #5a1a72 45%, #b04ed0);
  clip-path: polygon(50% 0, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%);
}

.emblem::before {
  content: '';
  position: absolute;
  inset: 5px;
  background: radial-gradient(circle at 50% 30%, #6b2788, #130e1c 75%);
  clip-path: inherit;
}

.emblem span {
  position: relative;
  color: #fff;
  font-size: 4.5rem;
  line-height: 1;
}
</style>
