# Aghs Labs frontend

Vue 3 and Tailwind CSS frontend for the sibling `AghsLabsApi` Spring Boot project.

## Run locally

Use Node.js 20 or newer. This project uses Vite 6 so it also runs on the currently installed Node 20.12.x. Start the backend on port 8080, then:

```powershell
cd C:\Users\lucas\Documents\apps\AghsLabs\AghsLabsFE
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies `/api` requests to `http://localhost:8080`. To use a different backend, copy `.env.example` to `.env` and set `VITE_API_TARGET`. For a production deployment, set `VITE_API_BASE_URL` to the externally accessible backend URL or proxy `/api` at your web server.

## Available pages

- **Home:** the Learn banner, then search by numeric match ID.
- **Learn:** `/learn` lets a player choose a role or hero to learn, or take a short quiz that suggests a role. A hero path starts with the items pros buy most in each phase of the game, with details on hover, focus or tap. Every path then shows recent wins by pros: picking one lists the player's own matches with that hero, and picking one of those opens `/players/compare/{player}/{pro}` with only that pair, named in the query. The panel above them searches that role or hero by hero and pro and groups the results, and "Load more" adds a page at a time. Sign-in is a stub (`src/composables/useSession.js`): it stores the chosen account in local storage and verifies nothing. Steam sign-in will replace it. The role picker, the quiz and its result have three designs each, with a button to switch between them. On screens from 1280px, the hero of a path, or three heroes for a role, stand on a stage behind the page instead of on the banner.
- **Match dashboard:** `/matches/details/{matchId}` with the winner highlighted first, score, duration, game mode, both teams, hero portraits, final item builds, and a ranked section for items repeated across the match. MVP ranking is a frontend estimate based on kills, assists, deaths, and hero damage.
- **Heroes:** `/heroes` with name and primary attribute filters.
- **Pro players & accounts:** lookup by `/player/{playerId}` with `/matches/{playerId}/recent` and `/matches/{playerId}/winLose`. The backend has no pro-player directory route.
- **Saved matches:** a signed-in player can save any match with its heart button. Their own profile lists them with both lineups; in matches they played, their hero is circled and the result is theirs.
- **Settings:** `/settings`, opened with the cog on the signed-in player's own profile. *Profile view* picks one of three designs for every profile page, with live previews. The choice is kept in local storage only (`src/composables/useProfileDesign.js`). To add a setting, add a child route in `src/router.js` and an entry to `SECTIONS` in `src/views/SettingsView.vue`.
- **Tournaments:** informative empty state until a tournament endpoint is added to the backend.

Hero and item image paths returned by the API are resolved against Valve's Steam CDN. The custom battlefield background is stored locally at `public/images/battlefield.png`.

The site fonts are bundled in `public/fonts` with their license notices, so no Google Fonts request is needed at runtime. Radiant highlights use Macondo Swash Caps, and Dire highlights use Metal Mania.

## Deploy

Pushing to `master` publishes the site to GitHub Pages. Set the repository variable `VITE_API_BASE_URL` to the API's `https://` address first. The site must be served from the root of a custom domain.
