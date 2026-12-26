const ease = [0.22, 1, 0.36, 1]

export const PANEL_REVEAL = { opacity: 0, y: 36, rotate: -2 }
export const SETTLED = { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }
export const revealTransition = (delay = 0) => ({ duration: 0.55, delay, ease })
export const COLLAPSE_TRANSITION = { duration: 0.32, ease }
