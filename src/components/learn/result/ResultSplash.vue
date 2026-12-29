<script setup>
import { motion } from 'motion-v'
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'
import { revealTransition } from '../../../lib/motion.js'

defineProps({ role: { type: Object, required: true }, reason: { type: String, required: true } })
</script>

<template>
  <div class="splash">
    <motion.div class="splash-art" aria-hidden="true" :initial="{ opacity: 0, scale: 1.15 }" :animate="{ opacity: 1, scale: 1 }" :transition="{ ...revealTransition(), duration: 0.9 }">
      <HeroArt :hero="role.heroes[0]" />
    </motion.div>
    <div class="relative -mt-20 px-4 sm:-mt-28 sm:px-10">
      <h1>
        <span class="block text-base font-semibold text-white [text-shadow:0_1px_6px_#000]">Your role is{{ ' ' }}</span>
        <motion.span
          class="block text-[clamp(3.4rem,17vw,8rem)]"
          :initial="{ opacity: 0, y: 90 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="revealTransition(0.35)"
        ><ShinyText :delay="0.9">{{ role.label }}</ShinyText></motion.span>
      </h1>
      <div class="max-w-2xl">
        <p class="mt-3 text-base leading-6 text-white">{{ reason }}</p>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.splash {
  margin-inline: -.625rem;
}

.splash-art {
  height: clamp(16rem, 62vw, 27rem);
  background: radial-gradient(circle at 60% 40%, rgba(217, 70, 255, .55), transparent 65%);
  -webkit-mask: linear-gradient(#000 62%, transparent);
  mask: linear-gradient(#000 62%, transparent);
}

@media (min-width: 640px) {
  .splash {
    margin-inline: 0;
  }

  .splash-art :deep(img) {
    object-fit: contain;
    object-position: right top;
  }
}
</style>
