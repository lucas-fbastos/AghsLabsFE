import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import MatchView from './views/MatchView.vue'
import HeroesView from './views/HeroesView.vue'
import PlayersView from './views/PlayersView.vue'
import PlayerProfileView from './views/PlayerProfileView.vue'
import PlayerComparisonView from './views/PlayerComparisonView.vue'
import LearnView from './views/LearnView.vue'
import SettingsView from './views/SettingsView.vue'
import TournamentsView from './views/TournamentsView.vue'
import ProfileViewSettings from './components/settings/ProfileViewSettings.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { title: 'Find a match' } },
    { path: '/matches/:id(\\d+)', component: MatchView, meta: { title: 'Match overview' } },
    { path: '/heroes', component: HeroesView, meta: { title: 'Heroes' } },
    {
      path: '/players/compare/:leftId(\\d+)/:rightId(\\d+)',
      component: PlayerComparisonView,
      meta: { title: 'Player comparison' },
    },
    { path: '/players/:id(\\d+)', component: PlayerProfileView, meta: { title: 'Player profile' } },
    { path: '/players', component: PlayersView, meta: { title: 'Compare players' } },
    { path: '/learn', component: LearnView, meta: { title: 'Learn' } },
    { path: '/tournaments', component: TournamentsView, meta: { title: 'Tournaments' } },
    {
      path: '/settings',
      component: SettingsView,
      redirect: '/settings/profile-view',
      meta: { title: 'Settings' },
      children: [{ path: 'profile-view', component: ProfileViewSettings }],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from) {
    // Following a link to the current address again should still scroll to its section.
    if (to.hash && (to.hash !== from.hash || to.path !== from.path || to.fullPath === from.fullPath)) return { el: to.hash }
    // Changing only the query, such as the comparison mode, keeps the scroll position.
    return to.path === from.path ? false : { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = `${to.meta.title || 'Dota 2 insights'} · Aghs Labs`
})

export default router
