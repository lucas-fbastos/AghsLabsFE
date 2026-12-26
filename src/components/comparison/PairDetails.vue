<script setup>
import { computed } from 'vue'
import { availableSections, missingDataNotes } from '../../lib/comparison.js'
import PartialDataChip from './PartialDataChip.vue'
import DetailPanels from './DetailPanels.vue'
import StatsSection from './sections/StatsSection.vue'
import FarmSection from './sections/FarmSection.vue'
import ItemsSection from './sections/ItemsSection.vue'
import SkillsSection from './sections/SkillsSection.vue'
import FightsSection from './sections/FightsSection.vue'

const props = defineProps({
  comparison: { type: Object, required: true },
  leftName: { type: String, required: true },
  rightName: { type: String, required: true },
})

const COMPONENTS = { stats: StatsSection, farm: FarmSection, items: ItemsSection, skills: SkillsSection, fights: FightsSection }
const sections = computed(() => availableSections(props.comparison).map(section => ({
  ...section,
  component: COMPONENTS[section.id],
  props: { comparison: props.comparison, leftName: props.leftName, rightName: props.rightName },
})))
const notes = computed(() => props.comparison.completeData
  ? []
  : missingDataNotes(props.comparison.availabilityWarnings, props.leftName, props.rightName))
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between gap-3 text-xs font-bold">
      <span class="truncate text-[var(--player-left)]">{{ leftName }}</span>
      <span class="truncate text-[var(--player-right)]">{{ rightName }}</span>
    </div>
    <DetailPanels :sections="sections" />
    <PartialDataChip class="mt-4" :notes="notes" />
  </div>
</template>
