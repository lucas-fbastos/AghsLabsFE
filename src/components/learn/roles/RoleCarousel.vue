<script setup>
import { onMounted, ref } from 'vue'
import { Check } from '@lucide/vue'
import HeroArt from '../../ui/HeroArt.vue'
import RoleFacts from '../RoleFacts.vue'
import { ROLES } from '../../../lib/learn.js'

const selected = defineModel({ type: String, default: '' })
const strip = ref(null)

// Only the strip scrolls here: scrollIntoView would also move the page.
onMounted(() => {
  const card = strip.value.querySelector('[aria-pressed="true"]')
  if (card) strip.value.scrollLeft = card.offsetLeft - (strip.value.clientWidth - card.offsetWidth) / 2
})
</script>

<template>
  <div ref="strip" class="reel role-strip" role="group" aria-label="Roles">
    <button
      v-for="role in ROLES"
      :key="role.key"
      type="button"
      class="role-slide"
      :aria-pressed="selected === role.key"
      @click="selected = role.key"
    >
      <span class="role-slide-art" aria-hidden="true"><HeroArt :hero="role.heroes[0]" /></span>
      <span class="flex items-end gap-3 px-4">
        <span class="display-font text-5xl leading-none text-[var(--accent-bright)]" aria-hidden="true">{{ role.position }}</span>
        <span class="display-font flex-1 text-2xl leading-tight text-white">{{ role.label }}</span>
        <Check v-if="selected === role.key" :size="24" class="text-[var(--accent-bright)]" aria-hidden="true" />
      </span>
      <RoleFacts :role="role" class="px-4 pt-3 pb-5" />
    </button>
  </div>
</template>

<style scoped>
.role-strip {
  position: relative;
  display: flex;
  gap: .75rem;
  margin-inline: -.625rem;
  padding: .25rem .625rem .75rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

.role-slide {
  display: flex;
  flex: 0 0 min(84%, 20rem);
  flex-direction: column;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, .14);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(170deg, #35184a, #0f0e15 60%);
  text-align: left;
  scroll-snap-align: center;
  transition: border-color .2s;
}

.role-slide[aria-pressed='true'] {
  border-color: var(--accent-bright);
}

.role-slide:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

.role-slide-art {
  width: 100%;
  height: 11rem;
  margin-bottom: -1rem;
  -webkit-mask: linear-gradient(#000 65%, transparent);
  mask: linear-gradient(#000 65%, transparent);
}
</style>
