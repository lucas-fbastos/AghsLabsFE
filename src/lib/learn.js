import { displayName } from './dota.js'
import { heroName, kdaText } from './profile.js'

/** `face` is how far from the left the face is in the hero's cutout, in percent. */
const hero = (localizedName, slug, face) => ({ localizedName, image: `/apps/dota2/images/dota_react/heroes/${slug}.png`, face })

/**
 * In position order, 1 to 5. The first of `heroes` is the face of the role, and `lineup`
 * are the three that stand for it on big screens. `code` is its name in the API.
 */
export const ROLES = [
  {
    key: 'carry',
    code: 'CARRY',
    position: 1,
    label: 'Hard Carry',
    summary: 'Weak early, unstoppable late. Farm the safe lane, then win fights and take objectives.',
    items: ['Battle Fury', 'Black King Bar', 'Satanic'],
    lineup: [hero('Juggernaut', 'juggernaut', 55), hero('Phantom Assassin', 'phantom_assassin', 68), hero('Drow Ranger', 'drow_ranger', 52)],
    heroes: [hero('Juggernaut', 'juggernaut'), hero('Phantom Assassin', 'phantom_assassin'), hero('Luna', 'luna'), hero('Drow Ranger', 'drow_ranger')],
  },
  {
    key: 'mid',
    code: 'MID',
    position: 2,
    label: 'Mid',
    summary: 'Win the 1v1 lane, level up fastest, and turn your ultimate into early kills across the map.',
    items: ['Witch Blade', 'Orchid Malevolence', 'Kaya'],
    lineup: [hero('Queen of Pain', 'queenofpain', 49), hero('Void Spirit', 'void_spirit', 45), hero('Invoker', 'invoker', 53)],
    heroes: [hero('Queen of Pain', 'queenofpain'), hero('Storm Spirit', 'storm_spirit'), hero('Ember Spirit', 'ember_spirit'), hero('Puck', 'puck')],
  },
  {
    key: 'offlane',
    code: 'OFFLANE',
    position: 3,
    label: 'Offlaner',
    summary: 'Pressure the enemy carry, then stand in front of your team and start the fights.',
    items: ['Blade Mail', 'Vanguard', 'Blink Dagger'],
    lineup: [hero('Axe', 'axe', 50), hero('Centaur Warrunner', 'centaur', 45), hero('Magnus', 'magnataur', 66)],
    heroes: [hero('Axe', 'axe'), hero('Centaur Warrunner', 'centaur'), hero('Beastmaster', 'beastmaster'), hero('Dark Seer', 'dark_seer')],
  },
  {
    key: 'soft',
    code: 'SOFT_SUPPORT',
    position: 4,
    label: 'Support',
    summary: 'Make plays. Control your lane, then be the first to roam and set up kills.',
    items: ['Spirit Vessel', 'Drum of Endurance', "Eul's Scepter"],
    lineup: [hero('Rubick', 'rubick', 55), hero('Mirana', 'mirana', 58), hero('Nyx Assassin', 'nyx_assassin', 35)],
    heroes: [hero('Lion', 'lion'), hero('Spirit Breaker', 'spirit_breaker'), hero('Hoodwink', 'hoodwink'), hero('Dark Willow', 'dark_willow')],
  },
  {
    key: 'hard',
    code: 'HARD_SUPPORT',
    position: 5,
    label: 'Dedicated Support',
    summary: 'Protect your carry, place the wards, and change fights with very little gold.',
    items: ['Force Staff', 'Glimmer Cape', 'Solar Crest'],
    lineup: [hero('Shadow Demon', 'shadow_demon', 46), hero('Warlock', 'warlock', 61), hero('Lion', 'lion', 40)],
    heroes: [hero('Warlock', 'warlock'), hero('Silencer', 'silencer'), hero('Ancient Apparition', 'ancient_apparition'), hero('Undying', 'undying')],
  },
]

export const roleByKey = key => ROLES.find(role => role.key === key)

/** A learning from the API as `{ learningId, type: 'role', role }` or `{ learningId, type: 'hero', hero }`. */
export const toLearnPath = ({ learningId, type, role, hero: learned }) => type === 'ROLE'
  ? { learningId, type: 'role', role: ROLES.find(entry => entry.code === role).key }
  : { learningId, type: 'hero', hero: learned }

export const toLearningRequest = path => path.type === 'role'
  ? { type: 'ROLE', role: roleByKey(path.role).code }
  : { type: 'HERO', heroId: path.hero.id }

/** What to show for a path: its name, what it is, and its hero art. `lineup` is that hero, or three for a role. */
export function describePath(path) {
  if (path.type === 'hero') return { name: path.hero.localizedName, kind: 'Hero', hero: path.hero, lineup: [path.hero] }
  const role = roleByKey(path.role)
  return { name: role.label, kind: `Position ${role.position}`, hero: role.heroes[0], lineup: role.lineup }
}

/** Teammates can win the same match, so its ID alone is not unique. */
export const winKey = win => `${win.match.matchId}-${win.player.accountId}`

/**
 * What picking a win does. Without a `label` it only opens the match: a player cannot be compared with
 * themselves, nor a match whose hero or player slot is unknown.
 */
export function winAction({ player, match }, accountId) {
  if (String(player.accountId) === accountId || match.playerSlot == null || match.hero?.id == null) return { text: 'Open match' }
  return {
    text: 'Compare with mine',
    label: `Compare ${displayName(player)}’s ${heroName(match.hero)} win, ${kdaText(match)}, with my match`,
  }
}

/** Wins by `hero` or `player`, as `{ key, label, hero, player, wins }` in the order they first appear. */
export function groupWins(wins, by) {
  const groups = new Map()
  for (const win of wins) {
    const { player, match } = win
    const key = String(by === 'hero' ? match.hero?.id : player.accountId)
    if (!groups.has(key)) {
      groups.set(key, by === 'hero'
        ? { key, label: heroName(match.hero), hero: match.hero, wins: [] }
        : { key, label: displayName(player), player, wins: [] })
    }
    groups.get(key).wins.push(win)
  }
  return [...groups.values()]
}

/**
 * `points` are in ROLES order. Playstyle weighs the most, so the other answers refine it
 * instead of contradicting it. `said` completes "You like to … and …".
 */
export const QUESTIONS = [
  {
    key: 'playstyle',
    title: 'How do you like to play?',
    options: [
      { key: 'farm', label: 'Farm for big items', detail: 'Mid to late game fights, with high hero and objective damage.', said: 'farm for big items', points: [6, 5, 0, 0, 0] },
      { key: 'help', label: 'Help the team', detail: 'Buy team items, scout the map, roam, and help others take objectives.', said: 'help your team', points: [0, 0, 0, 5, 5] },
      { key: 'front', label: 'Lead the charge', detail: 'Farm early to mid game, be the first point of contact, and take objectives.', said: 'lead the charge', points: [0, 2, 6, 1, 0] },
    ],
  },
  {
    key: 'activity',
    title: 'When do you like to get active?',
    options: [
      { key: 'start', label: 'As soon as it starts', detail: 'Buy items for the team, control the lane, and zone out enemies.', said: 'get active from the first minute', points: [0, 0, 1, 1, 4] },
      { key: 'soon', label: 'Soon', detail: 'Pressure the enemy heroes while farming a few small items.', said: 'pressure enemies early', points: [0, 1, 2, 3, 0] },
      { key: 'skills', label: 'When my strong skills are ready', detail: 'Use a level advantage to get kills or objectives.', said: 'strike once your strong skills are ready', points: [0, 4, 1, 1, 0] },
      { key: 'items', label: 'When my items are ready', detail: 'Join early after a good start, otherwise when it feels right.', said: 'join fights once your items are ready', points: [4, 1, 1, 0, 1] },
    ],
  },
  {
    key: 'archetypes',
    title: 'Which archetypes do you like the most?',
    hint: 'Pick one or more.',
    multiple: true,
    options: [
      { key: 'durable', label: 'Durable', points: [1, 0, 3, 0, 0] },
      { key: 'initiator', label: 'Initiator', points: [0, 0, 3, 2, 0] },
      { key: 'nuker', label: 'Nuker', points: [0, 3, 0, 2, 1] },
      { key: 'escapist', label: 'Escapist', points: [1, 3, 0, 1, 0] },
      { key: 'control', label: 'Control', points: [0, 1, 1, 2, 3] },
      { key: 'physical', label: 'Physical damage', points: [3, 0, 1, 0, 0] },
    ],
  },
]

const [PLAYSTYLE, ACTIVITY, ARCHETYPES] = QUESTIONS
const option = (question, key) => question.options.find(entry => entry.key === key)

/** `answers`: { playstyle: key, activity: key, archetypes: [key, …] }, all answered. */
export function recommendRole(answers) {
  const playstyle = option(PLAYSTYLE, answers.playstyle)
  const activity = option(ACTIVITY, answers.activity)
  const archetypes = answers.archetypes.map(key => option(ARCHETYPES, key))

  const ranked = ROLES.map((role, index) => {
    // Averaged, so picking many archetypes does not outweigh the other answers.
    const liked = archetypes.reduce((sum, entry) => sum + entry.points[index], 0) / archetypes.length
    const lane = playstyle.points[index]
    const timing = activity.points[index]
    return { role, lane, timing, score: lane + timing + liked }
  }).sort((a, b) => {
    // The averages are fractions, so equal scores can differ by a rounding error.
    const gap = b.score - a.score
    return Math.abs(gap) > 1e-9 ? gap : b.lane - a.lane || b.timing - a.timing || a.role.position - b.role.position
  })

  return {
    best: ranked[0].role,
    runnerUp: ranked[1].role,
    reason: `You like to ${playstyle.said} and ${activity.said}.`,
  }
}
