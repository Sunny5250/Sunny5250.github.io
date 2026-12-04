import { useEffect, useRef, useState } from 'react'
import { SegmentedControl, Toolbar, ToolbarTitle } from 'glisse'
import { profile } from './data'
import { Icon } from './Icon'
import { Intro, News, Credentials } from './Sections'
import { Publications } from './Publications'
import { Gallery } from './Gallery'

const navItems = [
  { value: 'profile', label: 'Profile' },
  { value: 'news', label: 'News' },
  { value: 'publications', label: 'Publications' },
  { value: 'education', label: 'Education' },
  { value: 'awards', label: 'Awards' },
]
const navIds = navItems.map(item => item.value)
const contactIcons = ['mail', 'scholar', 'github'] as const
const toolbarContacts = profile.contacts.map(({ label, href }, index) => ({
  label, href, icon: <Icon name={contactIcons[index]} />, target: href.startsWith('mailto:') ? undefined : '_blank',
}))

function useSectionNavigation() {
  const [active, setActive] = useState('profile')
  const header = useRef<HTMLElement>(null)
  const pinnedSection = useRef<{ id: string; arrived: boolean } | null>(null)
  const credentialPulse = useRef<Animation | null>(null)

  useEffect(() => {
    const sections = navIds.map(id => document.getElementById(id)!)
    if (sections.some(section => !section) || !header.current) return
    const chrome = header.current
    let frame = 0

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function update() {
      frame = 0
      const bounds = chrome.getBoundingClientRect()
      const anchorOffset = Math.ceil(bounds.height) + 18 + 'px'
      const rootStyle = document.documentElement.style
      if (rootStyle.getPropertyValue('--anchor-offset') !== anchorOffset) {
        rootStyle.setProperty('--anchor-offset', anchorOffset)
      }
      const line = bounds.bottom + 27
      const positions = sections.map(section => section.getBoundingClientRect())
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      let index = 0
      for (let current = 1; current < positions.length; current++) {
        if (positions[current].top <= line) index = current
      }
      const last = positions.length - 1
      const education = last - 1
      const sharedRow = Math.abs(positions[education].top - positions[last].top) < 2
      // Use the reading order for the two cards sharing a row. An explicit
      // click or link may still select either card at that same scroll position.
      if (sharedRow && (index >= education || atEnd)) index = education
      else if (atEnd) index = last

      const pinned = pinnedSection.current
      if (pinned) {
        const requested = navIds.indexOf(pinned.id)
        const box = positions[requested]
        const sameRow = sharedRow && requested >= education && index >= education
        if (box.bottom > line && (atEnd || sameRow)) index = requested
        if (index === requested) pinned.arrived = true
        else if (pinned.arrived) pinnedSection.current = null
      }
      setActive(navIds[index])
    }

    function followHash() {
      const id = location.hash.slice(1)
      pinnedSection.current = navIds.includes(id) ? { id, arrived: false } : null
      schedule()
    }

    function release() {
      pinnedSection.current = null
      schedule()
    }

    function releaseOnKey(event: KeyboardEvent) {
      if (!event.defaultPrevented && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) release()
    }

    // Defer layout reads and CSS writes until after ResizeObserver delivery.
    const observer = new ResizeObserver(schedule)
    observer.observe(chrome)
    observer.observe(document.getElementById('main-content')!)
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('hashchange', followHash)
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchmove', release, { passive: true })
    window.addEventListener('keydown', releaseOnKey)
    document.addEventListener('toggle', schedule, true)
    followHash()
    const initialTarget = document.getElementById(location.hash.slice(1))
    const initialFrame = initialTarget && !initialTarget.closest('[hidden]') && !initialTarget.closest('details:not([open])')
      ? requestAnimationFrame(() => initialTarget.scrollIntoView({ block: 'start' }))
      : 0

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(initialFrame)
      credentialPulse.current?.cancel()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('hashchange', followHash)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchmove', release)
      window.removeEventListener('keydown', releaseOnKey)
      document.removeEventListener('toggle', schedule, true)
    }
  }, [])

  function goToSection(value: string) {
    const section = document.getElementById(value)
    if (!section || !navIds.includes(value)) return
    pinnedSection.current = { id: value, arrived: false }
    setActive(value)
    if (location.hash !== '#' + value) history.pushState(null, '', '#' + value)
    section.scrollIntoView({ block: 'start' })
    credentialPulse.current?.cancel()
    if ((value === 'education' || value === 'awards') && matchMedia('(min-width: 720px)').matches) {
      const outlineColor = 'rgb(29 79 133 / .43)'
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const frames = reduced
        ? [{ outlineColor }, { outlineColor }]
        : [{ outlineColor: 'transparent' }, { outlineColor, offset: .28 }, { outlineColor: 'transparent' }]
      credentialPulse.current = section.animate(frames, { duration: 700, easing: 'ease-out' })
    }
  }

  return { active, header, goToSection }
}

export function App() {
  const { active, header, goToSection } = useSectionNavigation()
  const [figureIndex, setFigureIndex] = useState<number | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    function resumeKeyboardFocus(event: KeyboardEvent | FocusEvent) {
      const control = opener.current
      if (!control || document.querySelector('.gallery-dialog[open]')) return
      if (event.type === 'keydown' || event.target !== control) {
        control.removeAttribute('data-figure-pointer-focus')
      }
    }
    document.addEventListener('keydown', resumeKeyboardFocus)
    document.addEventListener('focusin', resumeKeyboardFocus)
    return () => {
      document.removeEventListener('keydown', resumeKeyboardFocus)
      document.removeEventListener('focusin', resumeKeyboardFocus)
    }
  }, [])

  function openFigure(index: number, control: HTMLElement, viaPointer = true) {
    opener.current?.removeAttribute('data-figure-pointer-focus')
    opener.current = control
    control.toggleAttribute('data-figure-pointer-focus', viaPointer)
    control.focus({ preventScroll: true })
    setFigureIndex(index)
  }

  function closeFigure() {
    setFigureIndex(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  return (
    <>
      <img className="atmosphere" src="/assets/img/liquid-atmosphere.svg" alt="" aria-hidden="true" data-glisse-backdrop="" />
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="site-header" ref={header}>
        <div className="content-shell">
          <Toolbar aria-label="Homepage toolbar" className="site-toolbar" items={[
            <ToolbarTitle title="Yuxuan Lin" subtitle="Fudan CS & AI" />,
            'spacer',
            <div className="site-navigation-slot">
              <SegmentedControl aria-label="Primary navigation" className="site-navigation" size="lg"
                items={navItems} value={active} onValueChange={goToSection} />
            </div>,
            toolbarContacts,
          ]} />
        </div>
      </header>
      <main className="content-shell page-content" id="main-content" tabIndex={-1}>
        <Intro />
        <News />
        <Publications onOpenFigure={openFigure} />
        <Credentials />
      </main>
      <footer className="content-shell site-footer">
        <span>© 2026 Yuxuan Lin</span>
        <span>Shanghai, China</span>
      </footer>
      <Gallery index={figureIndex} onIndexChange={setFigureIndex} onClose={closeFigure} />
    </>
  )
}
