<script setup>
import { motion } from 'motion-v'
import FoilCard from '../../ui/FoilCard.vue'
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'
import { revealTransition } from '../../../lib/motion.js'

defineProps({ role: { type: Object, required: true }, reason: { type: String, required: true } })
</script>

<template>
  <motion.div
    class="mx-auto max-w-md"
    :initial="{ opacity: 0, rotateY: -70, scale: 0.92, transformPerspective: 1100 }"
    :animate="{ opacity: 1, rotateY: 0, scale: 1, transformPerspective: 1100 }"
    :transition="{ ...revealTransition(), duration: 0.7 }"
  >
    <FoilCard class="text-center">
      <div class="result-art" aria-hidden="true"><HeroArt :hero="role.heroes[0]" /></div>
      <div class="relative -mt-10 px-5 pb-6">
        <h1>
          <span class="block text-sm font-semibold text-[#ecdff0] [text-shadow:0_1px_6px_#000]">Your role is{{ ' ' }}</span>
          <motion.span
            class="mt-1 block text-[clamp(3rem,15vw,4.4rem)]"
            :initial="{ opacity: 0, scale: 0.5 }"
            :animate="{ opacity: 1, scale: 1 }"
            :transition="revealTransition(0.45)"
          ><ShinyText :delay="1">{{ role.label }}</ShinyText></motion.span>
        </h1>
        <p class="mt-3 text-base leading-6 text-white">{{ reason }}</p>
        <slot />
      </div>
    </FoilCard>
  </motion.div>
</template>

<style scoped>
.result-art {
  height: 11rem;
  -webkit-mask: linear-gradient(#000 60%, transparent);
  mask: linear-gradient(#000 60%, transparent);
}
</style>
