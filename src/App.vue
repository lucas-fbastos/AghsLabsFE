<script setup>
import { MotionConfig } from 'motion-v'
import AppHeader from './components/AppHeader.vue'
import LikeFailure from './components/match/LikeFailure.vue'
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="min-h-screen bg-[#151515] text-[#edf0e9]">
      <AppHeader />
      <RouterView />
      <LikeFailure />
    </div>
  </MotionConfig>
</template>
