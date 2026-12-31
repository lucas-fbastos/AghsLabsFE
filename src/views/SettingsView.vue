<script setup>
import { ArrowLeft, IdCard, UserRound } from '@lucide/vue'
import ProfileMessage from '../components/profile/ProfileMessage.vue'
import { useSession } from '../composables/useSession.js'

/** The side menu. Each entry needs a child route of `/settings` in the router. */
const SECTIONS = [
  { to: '/settings/profile-view', label: 'Profile view', icon: IdCard },
]
const { user } = useSession()
</script>

<template>
  <main class="subtle-grid min-h-screen overflow-x-clip pt-23 pb-20 sm:pt-29">
    <div class="site-container max-w-7xl">
      <ProfileMessage v-if="!user" :icon="UserRound" title="Sign in to see your settings" text="Pick your account first, then come back here.">
        <RouterLink to="/learn" class="primary-button min-h-12">Sign in</RouterLink>
      </ProfileMessage>
      <template v-else>
        <RouterLink :to="`/players/${user.accountId}`" class="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-bright)]">
          <ArrowLeft :size="16" aria-hidden="true" />Your profile
        </RouterLink>
        <h1 class="display-font mt-1 text-3xl text-[#f4f1e7] sm:text-4xl">Settings</h1>
        <div class="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <nav aria-label="Settings" class="flex gap-1 overflow-x-auto border-b border-white/10 lg:flex-col lg:overflow-visible lg:border-b-0">
            <RouterLink
              v-for="section in SECTIONS"
              :key="section.to"
              :to="section.to"
              class="flex min-h-11 shrink-0 items-center gap-2.5 border-b-2 border-transparent px-3 text-sm font-semibold text-[#cbd2cb] hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-bright)] lg:border-b-0 lg:border-l-2"
              active-class="!border-[var(--accent)] bg-[var(--accent-soft)] !text-white"
            >
              <component :is="section.icon" :size="17" aria-hidden="true" />{{ section.label }}
            </RouterLink>
          </nav>
          <RouterView />
        </div>
      </template>
    </div>
  </main>
</template>
