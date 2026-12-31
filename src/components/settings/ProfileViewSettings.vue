<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import { Check, RefreshCw } from '@lucide/vue'
import ProfilePreview from './ProfilePreview.vue'
import { PROFILE_DESIGNS, useProfileDesign } from '../../composables/useProfileDesign.js'
import { useSession } from '../../composables/useSession.js'
import { api } from '../../lib/api.js'
import { lifetimeOf } from '../../lib/profile.js'

const { user } = useSession()
const { design: chosen, choose } = useProfileDesign()
const id = useId()
const overview = ref(null)
const failed = ref(false)
const lifetime = computed(() => lifetimeOf(overview.value))
let controller

async function load() {
  controller?.abort()
  overview.value = null
  failed.value = false
  const accountId = user.value?.accountId
  if (!accountId) return
  const request = new AbortController()
  controller = request
  try {
    const result = await api.playerOverview(accountId, request.signal)
    if (controller === request) overview.value = result
  } catch {
    if (controller === request) failed.value = true
  }
}

watch(() => user.value?.accountId, load, { immediate: true })
onBeforeUnmount(() => {
  controller?.abort()
  controller = null
})
</script>

<template>
  <section :aria-labelledby="`${id}-title`">
    <h2 :id="`${id}-title`" class="display-font text-2xl text-[#f4f1e7]">Profile view</h2>
    <p :id="`${id}-note`" class="mt-1.5 text-sm text-[#c5cec8]">Choose how player profiles look. This applies to every profile you open in this browser, and only you see it.</p>

    <div v-if="failed" class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#c5cec8]" role="alert">
      <p>We couldn’t load your profile for the previews. You can still choose a design.</p>
      <button type="button" class="ghost-button min-h-11" @click="load"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
    </div>

    <fieldset class="designs" :aria-labelledby="`${id}-title`" :aria-describedby="`${id}-note`">
      <div v-for="design in PROFILE_DESIGNS" :key="design.key" class="design v-panel" :class="{ 'design-chosen': design.key === chosen.key }">
        <div class="design-frame">
          <ProfilePreview v-if="overview" :design="design" :overview="overview" :lifetime="lifetime" />
          <p v-else-if="failed" class="grid h-full place-items-center p-3 text-center text-sm text-[#c5cec8]">Preview unavailable</p>
          <div v-else class="h-full animate-pulse bg-white/[.07] motion-reduce:animate-none"></div>
        </div>
        <div class="design-text">
          <input
            :id="`${id}-${design.key}`"
            type="radio"
            class="sr-only"
            :name="`${id}-design`"
            :value="design.key"
            :checked="design.key === chosen.key"
            :aria-describedby="`${id}-${design.key}-text`"
            @change="choose(design.key)"
          />
          <!-- Covers the whole card. It can't wrap the preview, which has links and buttons of its own. -->
          <label :for="`${id}-${design.key}`" class="design-label">
            <span class="design-mark" aria-hidden="true"><Check v-if="design.key === chosen.key" :size="14" :stroke-width="3" /></span>
            {{ design.name }}
          </label>
          <p :id="`${id}-${design.key}-text`" class="mt-1.5 text-[.82rem] leading-snug text-[#c5cec8]">{{ design.description }}</p>
        </div>
      </div>
    </fieldset>
    <p v-if="!overview && !failed" class="sr-only" role="status">Loading previews…</p>
  </section>
</template>

<style scoped>
.designs {
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin-top: 1.4rem;
}

.design {
  display: grid;
  min-width: 0;
  grid-template-columns: 42% minmax(0, 1fr);
  overflow: hidden;
  transition: border-color .2s;
}

.design-chosen {
  border-color: var(--accent);
}

.design:has(input:focus-visible) {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}

@media (hover: hover) {
  .design:not(.design-chosen):hover {
    border-color: var(--accent-border);
  }
}

.design-frame {
  aspect-ratio: 3 / 5;
  overflow: hidden;
  padding: .5rem .5rem 0;
  background: #151515;
}

.design-text {
  align-self: center;
  padding: .9rem;
}

.design-label {
  display: flex;
  align-items: center;
  gap: .6rem;
  color: #f4f1e7;
  font-weight: 700;
  cursor: pointer;
}

.design-label::after {
  content: '';
  position: absolute;
  z-index: 1;
  inset: 0;
}

.design-mark {
  display: grid;
  width: 1.35rem;
  height: 1.35rem;
  flex-shrink: 0;
  place-items: center;
  border: 2px solid rgba(255, 255, 255, .35);
  border-radius: 999px;
  color: #08000b;
}

.design-chosen .design-mark {
  border-color: var(--accent);
  background: var(--accent);
}

@media (min-width: 640px) {
  .designs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .design {
    grid-template-rows: auto 1fr;
    grid-template-columns: minmax(0, 1fr);
  }

  .design-frame {
    aspect-ratio: 4 / 5;
  }

  .design-text {
    align-self: start;
  }
}

/* The two-column designs are shorter than the phone and tablet ones. */
@media (min-width: 1024px) {
  .design-frame {
    aspect-ratio: 1;
  }
}
</style>
