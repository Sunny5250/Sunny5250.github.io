import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TabBar, Toolbar } from 'glisse'
import { Icon } from './Icon'
import { profile } from './data'

const items = ['Profile', 'News', 'Publications', 'Education', 'Awards', 'Service'].map(name => ({
  label: name,
  value: name.toLowerCase(),
  href: '#' + name.toLowerCase(),
}))

type Theme = 'light' | 'dark'
function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem('homepage-theme')
    return value === 'dark' || value === 'light' ? value : null
  } catch { return null }
}

function ThemeButton() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  const preference = useRef(storedTheme())
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setTheme(preference.current ?? (system.matches ? 'dark' : 'light'))
    const readStorage = (event: StorageEvent) => {
      if (event.key !== 'homepage-theme' && event.key !== null) return
      preference.current = storedTheme()
      sync()
    }
    sync()
    system.addEventListener('change', sync)
    window.addEventListener('storage', readStorage)
    return () => {
      system.removeEventListener('change', sync)
      window.removeEventListener('storage', readStorage)
    }
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = theme === 'dark' ? '#0c0d10' : '#f2f2f7'
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'
  function toggleTheme() {
    preference.current = next
    try { localStorage.setItem('homepage-theme', next) } catch {}
    setTheme(next)
  }
  return <Toolbar className="theme-button" aria-label="Appearance" items={[[{
    label: 'Switch to ' + next + ' mode',
    icon: <Icon name={next === 'dark' ? 'moon' : 'sun'} />,
    onSelect: toggleTheme,
  }]]} />
}

export function Navigation() {
  const header = useRef<HTMLElement>(null)
  const requested = useRef<string | null>(null)
  const [active, setActive] = useState('profile')

  useLayoutEffect(() => {
    const sections = items.map(item => document.getElementById(item.value)!)
    const bar = header.current!
    let frame = 0
    function update() {
      frame = 0
      const offset = Math.ceil(bar.getBoundingClientRect().height) + 8
      const root = document.documentElement
      if (root.style.getPropertyValue('--anchor-offset') !== offset + 'px') {
        root.style.setProperty('--anchor-offset', offset + 'px')
      }
      if (requested.current && location.hash !== '#' + requested.current) requested.current = null
      if (requested.current) {
        setActive(requested.current)
        return
      }
      const readingLine = offset + 6
      const current = sections.filter(section => section.getBoundingClientRect().top <= readingLine).at(-1)
      const atEnd = window.scrollY > 0 && window.scrollY + innerHeight >= root.scrollHeight - 2
      setActive(atEnd ? 'service' : current?.id ?? 'profile')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function manual() {
      requested.current = null
      schedule()
    }
    function scrollBarPress(event: PointerEvent) {
      if (event.target === document.documentElement && event.clientX >= document.documentElement.clientWidth) manual()
    }
    function releaseOnKey(event: KeyboardEvent) {
      if (!event.defaultPrevented && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) manual()
    }
    function followLocation() {
      requested.current = items.find(item => item.href === location.hash)?.value ?? null
      schedule()
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(bar)
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('wheel', manual, { passive: true })
    window.addEventListener('touchmove', manual, { passive: true })
    window.addEventListener('pointerdown', scrollBarPress, { passive: true })
    window.addEventListener('keydown', releaseOnKey)
    window.addEventListener('hashchange', followLocation)
    requested.current = items.find(item => item.href === location.hash)?.value ?? null
    update()
    const target = document.getElementById(location.hash.slice(1))
    if (target && items.some(item => item.value === target.id)) target.scrollIntoView({block: 'start'})
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('wheel', manual)
      window.removeEventListener('touchmove', manual)
      window.removeEventListener('pointerdown', scrollBarPress)
      window.removeEventListener('keydown', releaseOnKey)
      window.removeEventListener('hashchange', followLocation)
    }
  }, [])

  function scrollToSection(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    requested.current = id
    setActive(id)
    const hash = '#' + id
    if (location.hash !== hash) history.pushState(null, '', hash)
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    if (id === 'profile') window.scrollTo({ top: 0, behavior })
    else target.scrollIntoView({ block: 'start', behavior })
  }
  return <header className="site-header" ref={header}>
    <div className="outer-shell site-toolbar">
      <Toolbar className="site-brand" aria-label="Homepage" items={[[{ label: profile.name, href: '#profile' }]]} onClick={event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
        event.preventDefault()
        scrollToSection('profile')
      }} />
      <Toolbar className="site-nav" aria-label="Page sections" items={[
        <TabBar className="site-tabs" data-intrinsic-tabs="" aria-label="Primary navigation"
          items={items} value={active} onValueChange={scrollToSection}
          onClick={event => {
            // Glisse already selected the section. Let modified clicks open the real link.
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) event.preventDefault()
          }}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
            const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>(':scope > .lg-tab-labels[role="none"] > a'))
            const current = links.indexOf(document.activeElement as HTMLAnchorElement)
            if (current < 0) return
            const destinations: Record<string, number> = {
              ArrowLeft: Math.max(0, current - 1), ArrowRight: Math.min(links.length - 1, current + 1),
              Home: 0, End: links.length - 1,
            }
            if (!(event.key in destinations)) return
            event.preventDefault()
            links[destinations[event.key]].focus({ preventScroll: true })
          }} />,
      ]} />
      <ThemeButton />
    </div>
  </header>
}
