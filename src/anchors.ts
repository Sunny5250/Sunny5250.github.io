export const mobileHeader = matchMedia('(max-width: 720px)')
let lastY = window.scrollY

export function compactHeader(compact: boolean) {
  document.documentElement.toggleAttribute('data-compact-nav', compact && mobileHeader.matches)
}

export function trackHeader() {
  if (!mobileHeader.matches) return
  // Ignore small reversals and iOS rubber-banding at the ends of the document.
  const maxY = document.documentElement.scrollHeight - innerHeight
  const y = Math.max(0, Math.min(maxY, window.scrollY))
  if (y <= 1 || (y <= 48 && y < lastY)) compactHeader(false)
  else if (y - lastY >= 16 && y >= 96) compactHeader(true)
  else if (lastY - y >= 16) compactHeader(false)
  if (Math.abs(y - lastY) >= 16 || y === 0 || y === maxY) lastY = y
}

export function anchorFor(target: HTMLElement) {
  // Include the group heading for its first paper. Focus and the flash stay on the article.
  const group = target.closest<HTMLElement>('.publication-group')
  return group?.querySelector('article') === target ? group : target
}

// Choose the header state before the browser samples scroll-margin for an anchor jump.
export function prepareAnchor(target: HTMLElement) {
  if (!mobileHeader.matches) return
  const top = target.getBoundingClientRect().top
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop)
  if (target.id === 'profile') compactHeader(false)
  else if (Math.abs(top - margin) > 1) compactHeader(top > margin)
}

export function jumpToAnchor(target: HTMLElement) {
  prepareAnchor(target)
  target.scrollIntoView({ block: 'start', behavior: 'instant' })
  // A history restore is not a swipe. Don't flip the header after measuring its offset.
  lastY = window.scrollY
}

export function resetHeader() {
  compactHeader(false)
  lastY = window.scrollY
}
