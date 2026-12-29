<script setup>
import { computed } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import BannerSpotlight from './banner/BannerSpotlight.vue'
import BannerSplit from './banner/BannerSplit.vue'
import BannerPoster from './banner/BannerPoster.vue'
import { useSession } from '../../composables/useSession.js'
import { useVariant } from '../../composables/useVariant.js'

const DESIGNS = [
  { key: 'a', name: 'Spotlight', component: BannerSpotlight },
  { key: 'b', name: 'Split', component: BannerSplit },
  { key: 'c', name: 'Poster', component: BannerPoster },
]
const { variant, index, cycle } = useVariant('learn-banner', DESIGNS, 'banner')
const { isSignedIn } = useSession()
const cta = computed(() => isSignedIn.value ? 'Continue learning' : 'Start learning')
</script>

<template>
  <div class="grid justify-items-center gap-6">
    <component :is="variant.component" class="w-full" :cta="cta" />
    <VariantSwitcher label="Banner" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
  </div>
</template>
