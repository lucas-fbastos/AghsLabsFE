<script setup>
import { computed, ref } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ConfirmBar from './ConfirmBar.vue'
import RoleRows from './roles/RoleRows.vue'
import RoleCarousel from './roles/RoleCarousel.vue'
import RoleMap from './roles/RoleMap.vue'
import { useVariant } from '../../composables/useVariant.js'
import { roleByKey } from '../../lib/learn.js'

const props = defineProps({ initial: { type: String, default: '' } })
defineEmits(['confirm'])

const DESIGNS = [
  { key: 'a', name: 'Rows', component: RoleRows },
  { key: 'b', name: 'Carousel', component: RoleCarousel },
  { key: 'c', name: 'Map', component: RoleMap },
]
const { variant, index, cycle } = useVariant('learn-roles', DESIGNS, 'roles')
const selected = ref(props.initial)
const role = computed(() => roleByKey(selected.value))
</script>

<template>
  <div>
    <component :is="variant.component" v-model="selected" />
    <ConfirmBar :name="role?.label" @confirm="$emit('confirm', selected)" />
    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Roles" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
  </div>
</template>
