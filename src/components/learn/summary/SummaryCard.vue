<script setup>
import FoilCard from '../../ui/FoilCard.vue'
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'

defineProps({
  choice: { type: Object, required: true },
  /** While the path is being removed. */
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])
</script>

<template>
  <FoilCard class="mx-auto max-w-md">
    <div class="summary-art" aria-hidden="true"><HeroArt :hero="choice.hero" /></div>
    <div class="relative -mt-6 px-5 pb-5">
      <h1>
        <span class="block text-sm font-semibold text-[#ecdff0] [text-shadow:0_1px_6px_#000]">You’re learning{{ ' ' }}</span>
        <span class="mt-1 block text-5xl"><ShinyText>{{ choice.name }}</ShinyText></span>
      </h1>
      <p class="mt-1 text-sm text-[#ecdff0]">{{ choice.kind }}</p>
      <p class="mt-4 text-sm leading-6 text-[#d9ddd4]">Your choice is saved. See how the pros win below.</p>
      <button type="button" class="ghost-button mt-5 w-full justify-center" :disabled="busy" @click="$emit('stop')">Stop learning</button>
    </div>
  </FoilCard>
</template>

<style scoped>
.summary-art {
  height: 14rem;
  -webkit-mask: linear-gradient(#000 65%, transparent);
  mask: linear-gradient(#000 65%, transparent);
}
</style>
