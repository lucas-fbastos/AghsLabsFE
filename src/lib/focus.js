/** Moves focus to the first heading inside `root`, so a new step is announced and tabbing starts there. */
export function focusHeading(root) {
  const heading = root?.querySelector('h1, h2')
  if (!heading) return
  heading.tabIndex = -1
  heading.style.outline = 'none'
  heading.focus({ preventScroll: true })
}
