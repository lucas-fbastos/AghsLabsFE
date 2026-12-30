<script setup>
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'
import StopButton from './StopButton.vue'

defineProps({
  choice: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})
defineEmits(['stop'])
</script>

<template>
  <div class="band">
    <div class="band-art" aria-hidden="true"><HeroArt :hero="choice.hero" /></div>
    <h1 class="min-w-0">
      <span class="block text-xs font-semibold text-[#d9c8df]">You’re learning{{ ' ' }}</span>
      <span class="block text-[2.2rem] leading-none sm:text-5xl"><ShinyText>{{ choice.name }}</ShinyText></span>
    </h1>
    <StopButton class="band-stop" :name="choice.name" :busy="busy" @click="$emit('stop')" />
  </div>
</template>

<style scoped>
.band {
  position: relative;
  display: flex;
  min-height: 6rem;
  align-items: flex-end;
  justify-content: space-between;
  gap: .75rem;
  overflow: hidden;
  isolation: isolate;
  padding: .5rem .4rem .45rem 1rem;
  border-radius: .4rem 1.4rem;
  background: linear-gradient(100deg, #130e1c 25%, #5a1a72);
}

.band-art {
  position: absolute;
  z-index: -1;
  top: -6%;
  right: 10%;
  width: 15rem;
  height: 150%;
  -webkit-mask: linear-gradient(90deg, transparent, #000 35%);
  mask: linear-gradient(90deg, transparent, #000 35%);
}

.band-stop {
  background: rgba(12, 10, 18, .82);
}

@media (min-width: 640px) {
  .band {
    min-height: 7.5rem;
  }

  .band-art {
    width: 19rem;
  }
}
</style>
