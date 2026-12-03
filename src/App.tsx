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
  const pinnedSection = useRef<string | null>(null)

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
      const line = chrome.getBoundingClientRect().bottom + 27
      const positions = sections.map(section => section.getBoundingClientRect())
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      let index = 0
      for (let current = 1; current < positions.length; current++) {
        if (positions[current].top <= line) index = current
      }
      if (atEnd) index = positions.length - 1

      const requested = navIds.indexOf(pinnedSection.current || '')
      if (requested >= 0) {
        const box = positions[requested]
        const sharedRow = requested >= 3 && Math.abs(positions[3].top - positions[4].top) < 2
        if (box.bottom > line && (atEnd || (sharedRow && box.top <= line))) index = requested
      }
      setActive(navIds[index])
    }

    function sizeChanged() {
      document.documentElement.style.setProperty('--anchor-offset', chrome.offsetHeight + 18 + 'px')
      schedule()
    }

    function followHash() {
      pinnedSection.current = navIds.includes(location.hash.slice(1)) ? location.hash.slice(1) : null
      schedule()
    }

    function release() {
      pinnedSection.current = null
      schedule()
    }

    function releaseOnKey(event: KeyboardEvent) {
      if (!event.defaultPrevented && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) release()
    }

    const observer = new ResizeObserver(sizeChanged)
    observer.observe(chrome)
    observer.observe(document.getElementById('main-content')!)
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('hashchange', followHash)
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchmove', release, { passive: true })
    window.addEventListener('keydown', releaseOnKey)
    document.addEventListener('toggle', schedule, true)
    sizeChanged()
    followHash()
    const initialTarget = document.getElementById(location.hash.slice(1))
    const initialFrame = initialTarget && !initialTarget.closest('[hidden]') && !initialTarget.closest('details:not([open])')
      ? requestAnimationFrame(() => initialTarget.scrollIntoView({ block: 'start' }))
      : 0

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(initialFrame)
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
    if (!section) return
    pinnedSection.current = value
    setActive(value)
    if (location.hash !== '#' + value) history.pushState(null, '', '#' + value)
    section.scrollIntoView({ block: 'start' })
  }

  return { active, header, goToSection }
}

export function App() {
  const { active, header, goToSection } = useSectionNavigation()
  const [figureIndex, setFigureIndex] = useState<number | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  function openFigure(index: number, control: HTMLElement) {
    opener.current = control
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
      <header className="site-header content-shell" ref={header}>
        <Toolbar aria-label="Homepage toolbar" className="site-toolbar" items={[
          <ToolbarTitle title="Yuxuan Lin" subtitle="Fudan CS & AI" />,
          'spacer',
          <SegmentedControl aria-label="Primary navigation" className="site-navigation" size="sm"
            items={navItems} value={active} onValueChange={goToSection} />,
          toolbarContacts,
        ]} />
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
