import { onBeforeUnmount, onMounted, watch } from 'vue'

/** How far the push reaches, in cards. */
const REACH = 3
/** Extra pixels between the enlarged card and its neighbours. */
const EXTRA_GAP = 6
/** Pixels kept free at the edge of the screen. */
const SCREEN_MARGIN = 4

const PROPERTIES = ['--grow', '--push-x', '--push-y', '--lift']
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/**
 * Enlarges the hero under the mouse, or with keyboard focus, and pushes the ones around it away.
 * Sets `--grow`, `--push-x`, `--push-y` and `--lift` on the `[data-hero]` elements inside
 * `container`, which must be positioned; the `hero-repel` class turns them into movement.
 *
 * `heroes` returns the current list.
 */
export function useHeroRepel(container, heroes, { scale }) {
  let activeId = null

  function apply() {
    const root = container.value
    if (!root) return
    // Offsets ignore transforms, so cards that are mid-animation still measure correctly.
    const cards = [...root.querySelectorAll('[data-hero]')].map(element => ({
      element,
      left: element.offsetLeft,
      top: element.offsetTop,
      width: element.offsetWidth,
      height: element.offsetHeight,
    }))
    const active = activeId === null ? null : cards.find(card => card.element.dataset.hero === activeId)
    if (!active) {
      for (const { element } of cards) PROPERTIES.forEach(name => element.style.removeProperty(name))
      return
    }

    // How far left and right a card may go.
    const box = root.getBoundingClientRect()
    const minLeft = SCREEN_MARGIN - box.left
    const maxRight = document.documentElement.clientWidth - SCREEN_MARGIN - box.left

    // A card as wide as a phone can only grow into the margins.
    const grow = Math.max(1, Math.min(scale, (maxRight - minLeft) / active.width))
    const overhangX = (grow - 1) * active.width / 2
    const overhangY = (grow - 1) * active.height / 2
    const shift = clamp(0, minLeft + overhangX - active.left, maxRight - overhangX - active.left - active.width)

    for (const card of cards) {
      const { element, left, top, width, height } = card
      const x = (left - active.left) / width
      const y = (top - active.top) / height
      const distance = Math.hypot(x, y)
      const strength = card === active ? 1 : Math.max(0, 1 - (distance - 1) / REACH)
      if (!strength) {
        PROPERTIES.forEach(name => element.style.removeProperty(name))
        continue
      }
      let pushX = shift
      let pushY = 0
      if (card !== active) {
        const reachX = overhangX + EXTRA_GAP + shift * Math.sign(x)
        pushX = clamp(x / distance * reachX * strength, minLeft - left, maxRight - left - width)
        pushY = y / distance * (overhangY + EXTRA_GAP) * strength
      }
      element.style.setProperty('--grow', card === active ? grow.toFixed(3) : 1)
      element.style.setProperty('--push-x', `${pushX.toFixed(1)}px`)
      element.style.setProperty('--push-y', `${pushY.toFixed(1)}px`)
      element.style.setProperty('--lift', card === active ? 2 : 0)
    }
  }

  function activate(id) {
    if (id === activeId) return
    activeId = id
    apply()
  }

  const heroOf = event => event.target.closest('[data-hero]')?.dataset.hero
  // Crossing the gap between two cards keeps the last one enlarged, so nothing flickers.
  const onMouseOver = event => { if (heroOf(event)) activate(heroOf(event)) }
  const onFocusIn = event => { if (event.target.matches(':focus-visible')) activate(heroOf(event) ?? null) }
  const clear = () => activate(null)

  let observer
  onMounted(() => {
    const root = container.value
    root.addEventListener('mouseover', onMouseOver)
    root.addEventListener('mouseleave', clear)
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', clear)
    observer = new ResizeObserver(apply)
    observer.observe(root)
  })
  onBeforeUnmount(() => observer?.disconnect())
  watch(heroes, apply, { flush: 'post' })
}
