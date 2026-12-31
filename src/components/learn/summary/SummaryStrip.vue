<script setup>
import HeroArt from '../../ui/HeroArt.vue'
import ShinyText from '../../ui/ShinyText.vue'
import StopButton from './StopButton.vue'

defineProps({
  choice: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  /** Without a box and art, as the title of the stage behind it. */
  stage: { type: Boolean, default: false },
})
defineEmits(['stop'])
</script>

<template>
  <div class="strip" :class="stage && 'strip-stage'">
    <div v-if="!stage" class="strip-art" aria-hidden="true"><HeroArt :hero="choice.hero" /></div>
    <h1 class="min-w-0 flex-1 py-2">
      <span class="strip-kicker block text-sm font-semibold text-[#d9c8df]">You’re learning{{ ' ' }}</span>
      <span class="strip-name block text-[1.6rem] leading-none sm:text-[2.1rem]"><ShinyText>{{ choice.name }}</ShinyText></span>
    </h1>
    <StopButton class="mr-3" :name="choice.name" :busy="busy" @click="$emit('stop')" />
  </div>
</template>

<style scoped>
.strip {
  display: flex;
  min-height: 4rem;
  align-items: center;
  gap: .75rem;
  overflow: hidden;
  border: 2px solid var(--accent-border);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(100deg, #4a1a60, #17101f 65%);
}

/* The art takes the row's height instead of setting it. */
.strip-art {
  position: relative;
  flex: none;
  align-self: stretch;
  width: 5.25rem;
  -webkit-mask: linear-gradient(90deg, #000 70%, transparent);
  mask: linear-gradient(90deg, #000 70%, transparent);
}

.strip-art > img {
  position: absolute;
  inset: 0;
}

@media (min-width: 640px) {
  .strip {
    min-height: 4.5rem;
  }

  .strip-art {
    width: 9rem;
  }
}

.strip-stage {
  min-height: 13rem;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 0;
  overflow: visible;
  border: 0;
  background: none;
}

.strip-stage > h1 {
  flex: none;
}

.strip-stage .strip-kicker {
  margin-bottom: .25rem;
  font-size: 1.35rem;
}

.strip-stage .strip-name {
  font-size: 4rem;
}

.strip-stage > button {
  margin-top: .5rem;
}
</style>
