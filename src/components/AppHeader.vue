<script setup>
import {onMounted, ref, watch} from 'vue'
import {Menu, X, ArrowUpRight, LogOut, Swords, UserRound} from '@lucide/vue'
import {displayName, imageUrl} from '../lib/dota.js'
import {useSession} from '../composables/useSession.js'

const {user, signOut, completeProfile} = useSession()
const avatarFailed = ref(false)
watch(() => user.value?.avatarFull, () => { avatarFailed.value = false })
onMounted(completeProfile)
const open = ref(false)
const links = [
  {to: '/learn', label: 'Learn'},
  {to: '/heroes', label: 'Heroes'},
  {to: '/players', label: 'Compare players'},
  {to: '/tournaments', label: 'Tournaments'},
]
</script>

<template>
  <header class="absolute inset-x-0 top-0 z-30 border-b border-[#d946ff]/20 bg-[#151515]">
    <div class="site-container flex h-19 items-center justify-between gap-3 sm:gap-5">
      <RouterLink to="/" class="group flex shrink-0 items-center gap-3" @click="open = false"
                  aria-label="Aghs Labs home">
        <span
            class="flex size-10 items-center justify-center rounded-lg border border-[#d946ff]/45 bg-[#d946ff]/10 text-[#d946ff] shadow-[0_0_25px_rgba(217,70,255,.2)]"><Swords
            :size="21" :stroke-width="1.5"/></span>
        <span class="display-font text-[1.4rem] leading-none tracking-[.04em] text-[#eee9d8]">AGHS <span
            class="text-[#d946ff]">LABS</span><small
            class="mt-1 block font-sans text-[.48rem] font-bold tracking-[.32em] text-[#aab4ad]">DOTA 2 ANALYSIS</small></span>
      </RouterLink>
      <nav class="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to"
                    class="border-b-2 border-transparent py-2 text-[.82rem] font-semibold text-[#cbd2cb] transition hover:text-[#d946ff]"
                    active-class="!border-[#d946ff] !text-[#d946ff]">{{ link.label }}
        </RouterLink>
      </nav>
      <div class="flex items-center gap-4 max-lg:ml-auto">
        <RouterLink to="/#find-match"
                    class="hidden items-center gap-2 rounded-lg border border-[#d946ff]/40 px-4 py-2 text-xs font-bold uppercase tracking-[.13em] text-[#d946ff] transition hover:bg-[#d946ff]/10 sm:flex">
          Find a match
          <ArrowUpRight :size="15"/>
        </RouterLink>
        <div v-if="user" class="flex items-center gap-1">
          <RouterLink :to="`/players/${user.accountId}`" class="flex min-h-11 items-center gap-2 rounded-lg" :aria-label="`${displayName(user)}, your profile`" @click="open = false">
            <img v-if="imageUrl(user.avatarFull) && !avatarFailed" :src="imageUrl(user.avatarFull)" alt="" class="size-10 shrink-0 rounded-lg object-cover" @error="avatarFailed = true"/>
            <span v-else class="grid size-10 shrink-0 place-items-center rounded-lg bg-white/[.06]"><UserRound :size="19" aria-hidden="true"/></span>
            <span class="hidden max-w-17 truncate text-xs font-semibold text-[#edf0e9] min-[360px]:block sm:max-w-36 sm:text-sm">{{ displayName(user) }}</span>
          </RouterLink>
          <button type="button" class="hidden size-11 place-items-center rounded-lg text-[#cbd2cb] hover:text-white lg:grid" aria-label="Sign out" title="Sign out" @click="signOut">
            <LogOut :size="18" aria-hidden="true"/>
          </button>
        </div>
      </div>
      <button class="rounded-lg border border-white/20 p-2.5 text-[#e9e5d8] lg:hidden" type="button"
              :aria-label="open ? 'Close menu' : 'Open menu'" :aria-expanded="open" @click="open = !open">
        <X v-if="open" :size="20"/>
        <Menu v-else :size="20"/>
      </button>
    </div>
    <nav v-if="open" class="glass site-container mb-3 grid rounded-xl p-2 lg:hidden" aria-label="Mobile navigation">
      <RouterLink v-for="link in links" :key="link.to" :to="link.to"
                  class="rounded-lg px-4 py-3 text-sm text-[#e6e9df] hover:bg-white/10" @click="open = false">
        {{ link.label }}
      </RouterLink>
      <RouterLink to="/#find-match" class="rounded-lg px-4 py-3 text-sm text-[#d946ff] hover:bg-white/10" @click="open = false">
        Find a match
      </RouterLink>
      <button v-if="user" type="button" class="flex items-center gap-2 rounded-lg border-t border-white/10 px-4 py-3 text-left text-[#e6e9df] hover:bg-white/10" @click="signOut(); open = false">
        <LogOut :size="16" class="shrink-0" aria-hidden="true"/><span class="truncate text-sm">Sign out {{ displayName(user) }}</span>
      </button>
    </nav>
  </header>
</template>
