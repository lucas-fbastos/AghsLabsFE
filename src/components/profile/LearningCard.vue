<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { GraduationCap } from '@lucide/vue'
import FoilCard from '../ui/FoilCard.vue'
import HeroArt from '../ui/HeroArt.vue'
import SectionTitle from './SectionTitle.vue'
import { describePath } from '../../lib/learn.js'

/** The heroes and roles a player is learning. */
const props = defineProps({
  paths: { type: Array, required: true },
  /** Links each one to the learn page, which only shows the signed-in player's own. */
  own: { type: Boolean, default: false },
})

const entries = computed(() => props.paths.map(path => ({
  id: path.learningId,
  ...describePath(path),
  // A plain element ignores the props of a link.
  tag: props.own ? RouterLink : 'div',
  link: props.own ? { to: `/learn?learning=${path.learningId}` } : {},
})))
</script>

<template>
  <section class="min-w-0" aria-label="Learning">
    <SectionTitle :icon="GraduationCap" title="Learning" />
    <!-- Without links inside, the list itself takes focus, so the keyboard can scroll it. -->
    <ul class="reel foils" :class="entries.length > 1 && 'foils-scroll'" :tabindex="entries.length > 1 && !own ? 0 : undefined">
      <li v-for="entry in entries" :key="entry.id">
        <component :is="entry.tag" v-bind="entry.link" class="foil-link">
          <FoilCard>
            <span class="foil-art" aria-hidden="true"><HeroArt :hero="entry.hero" /></span>
            <span class="relative -mt-7 block px-4 pb-4">
              <span class="display-font block text-2xl leading-tight text-white [text-shadow:0_1px_8px_#000]">{{ entry.name }}</span>
              <span class="mt-0.5 block text-xs text-[#ecdff0]">{{ entry.kind }}</span>
            </span>
          </FoilCard>
        </component>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.foils {
  display: grid;
  gap: .75rem;
  /* Room for the focus ring, which scrolling would cut off. */
  margin: -.3rem;
  padding: .3rem;
}

/* Shows the first card and the top of the next one, so it is clear that there is more. */
.foils-scroll {
  max-height: 18.5rem;
  overflow-y: auto;
  scroll-snap-type: y proximity;
  scroll-padding: .3rem;
}

.foils > li {
  display: grid;
  scroll-snap-align: start;
}

.foil-link {
  display: grid;
  border-radius: .4rem 1.4rem;
}

.foils:focus-visible,
.foil-link:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

.foil-art {
  display: block;
  height: 10rem;
  -webkit-mask: linear-gradient(#000 60%, transparent);
  mask: linear-gradient(#000 60%, transparent);
}
</style>
