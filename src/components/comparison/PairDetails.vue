<script setup>
import { computed } from 'vue'
import { availableSections, missingDataNotes, unparsedMatches } from '../../lib/comparison.js'
import PartialDataChip from './PartialDataChip.vue'
import FullMatchButton from './FullMatchButton.vue'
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
  parseJobs: { type: Map, required: true },
})
defineEmits(['request-parse'])

const COMPONENTS = { stats: StatsSection, farm: FarmSection, items: ItemsSection, skills: SkillsSection, fights: FightsSection }
const sections = computed(() => availableSections(props.comparison).map(section => ({
  ...section,
  component: COMPONENTS[section.id],
  props: { comparison: props.comparison, leftName: props.leftName, rightName: props.rightName },
})))
const notes = computed(() => props.comparison.completeData
  ? []
  : missingDataNotes(props.comparison.availabilityWarnings, props.leftName, props.rightName))
const unparsed = computed(() => unparsedMatches(props.comparison, props.leftName, props.rightName))
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between gap-3 text-xs font-bold">
      <span class="truncate text-[var(--player-left)]">{{ leftName }}</span>
      <span class="truncate text-[var(--player-right)]">{{ rightName }}</span>
    </div>
    <DetailPanels :sections="sections" />
    <div v-if="notes.length" class="mt-4 flex flex-wrap items-start gap-3">
      <PartialDataChip :notes="notes" />
      <FullMatchButton
        v-for="match in unparsed"
        :key="match.matchId"
        :name="match.name"
        :job="parseJobs.get(match.matchId)"
        @request="$emit('request-parse', match.matchId)"
      />
    </div>
  </div>
</template>
