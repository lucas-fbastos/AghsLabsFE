<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef } from 'vue'
import { useReducedMotion } from 'motion-v'
import { ChevronDown, Gamepad2, Swords } from '@lucide/vue'
import CollapseBody from '../ui/CollapseBody.vue'
import MatchGroup from './MatchGroup.vue'
import ProfileMessage from './ProfileMessage.vue'
import SectionTitle from './SectionTitle.vue'
import { COLLAPSE_TRANSITION } from '../../lib/motion.js'

const PREVIEW = 5
const props = defineProps({
  matches: { type: Array, required: true },
  layout: { type: String, required: true },
})
const expanded = defineModel('expanded', { type: Boolean, default: false })
const root = useTemplateRef('root')
const toggle = useTemplateRef('toggle')
const reduced = useReducedMotion()
const target = ref(null)
const extraId = `matches-${useId()}`
const preview = computed(() => props.matches.slice(0, PREVIEW))
const extra = computed(() => props.matches.slice(PREVIEW))

// A newer action cancels the wait of the one before it, so only the last one scrolls.
let pending
const listResized = () => new Promise((resolve) => {
  clearTimeout(pending)
  pending = setTimeout(resolve, reduced.value ? 50 : COLLAPSE_TRANSITION.duration * 1000 + 50)
})
onBeforeUnmount(() => clearTimeout(pending))
const scrollBehavior = () => reduced.value ? 'instant' : 'smooth'

async function toggleExpanded() {
  expanded.value = !expanded.value
  clearTimeout(pending)
  if (expanded.value) return
  // Closing a long list can leave the button far off screen.
  await listResized()
  toggle.value?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
}

/** Reveals a match, scrolls to it and moves focus there. */
async function jumpTo(index) {
  target.value = null
  clearTimeout(pending)
  if (index >= PREVIEW && !expanded.value) {
    expanded.value = true
    await listResized()
  } else {
    await nextTick()
  }
  const item = root.value?.querySelector(`[data-match="${index}"]`)
  if (!item) return
  target.value = index
  item.scrollIntoView({ block: 'center', behavior: scrollBehavior() })
  item.querySelector('a').focus({ preventScroll: true })
}
defineExpose({ jumpTo })
</script>

<template>
  <section ref="root" :class="`match-list match-list-${layout}`">
    <SectionTitle :icon="Swords" title="Latest matches" />
    <ProfileMessage v-if="!matches.length" :icon="Gamepad2" title="No public matches found" text="Stats appear here once matches are public." compact />
    <template v-else>
      <div :class="layout === 'panel' && 'match-panel v-panel'">
        <MatchGroup :matches="preview" :layout="layout" :target="target" :last="!expanded || !extra.length" class="match-preview" />
        <div :id="extraId" class="match-extra">
          <CollapseBody :open="expanded">
            <MatchGroup :matches="extra" :layout="layout" :offset="PREVIEW" :target="target" class="match-rest" />
          </CollapseBody>
        </div>
      </div>
      <button v-if="extra.length" ref="toggle" type="button" class="ghost-button match-toggle" :aria-expanded="expanded" :aria-controls="extraId" @click="toggleExpanded">
        <span class="text-sm font-bold">{{ expanded ? 'Show less' : 'Show more' }}</span>
        <ChevronDown :size="16" class="transition-transform duration-300 motion-reduce:transition-none" :class="expanded && 'rotate-180'" aria-hidden="true" />
      </button>
    </template>
  </section>
</template>

<style scoped>
/* Room for the hero art that rises above the first card. */
.match-list-cards .match-preview {
  margin-top: 2rem;
}

.match-list-cards .match-rest {
  margin-top: 1.75rem;
}

.match-list-rail .match-rest {
  margin-top: .6rem;
}

.match-panel {
  container-type: inline-size;
}

/* CollapseBody clips at its edges; clip a little further out for raised hero art and focus rings. */
.match-extra > :deep(.overflow-hidden) {
  display: flow-root;
  overflow: visible;
  clip-path: inset(-32px -8px -8px);
}

.match-toggle {
  width: 100%;
  min-height: 3rem;
  justify-content: center;
  margin-top: .9rem;
  scroll-margin-block: 6rem;
}

.match-toggle:active {
  background: var(--accent-soft);
}

.match-toggle:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}
</style>
