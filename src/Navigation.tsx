import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent } from 'react'
import { GlassButton, GlassLens } from '@/components/liquid-glass'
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
  return (
    <GlassButton material="tinted" className="theme-button w-10 px-0! bg-(--subtle)" aria-label={`Switch to ${next} mode`}
      icon={<Icon name={next === 'dark' ? 'moon' : 'sun'} />} onClick={toggleTheme} />
  )
}

function navigateTabs(event: ReactKeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const links = Array.from(event.currentTarget.querySelectorAll('a'))
  const current = links.indexOf(event.target as HTMLAnchorElement)
  if (current < 0) return
  if (event.key === ' ') {
    event.preventDefault()
    links[current].click()
    return
  }
  const destinations: Record<string, number> = {
    ArrowLeft: (current + links.length - 1) % links.length,
    ArrowRight: (current + 1) % links.length,
    Home: 0,
    End: links.length - 1,
  }
  if (!(event.key in destinations)) return
  event.preventDefault()
  links[destinations[event.key]].focus({ preventScroll: true })
}

export function Navigation() {
  const header = useRef<HTMLElement>(null)
  const requested = useRef<HTMLElement | null>(null)
  const reachedEnd = useRef(false)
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
      const remaining = root.scrollHeight - innerHeight - window.scrollY
      const target = requested.current
      if (target && location.hash === '#' + target.id && (!reachedEnd.current || remaining <= 2)) {
        setActive(target.id)
        // Keep an explicitly selected short section active only while it is pinned at the end.
        reachedEnd.current = remaining <= 2 && target.getBoundingClientRect().top >= offset - 1
        const landed = target.id === 'profile' ? window.scrollY <= 1 : Math.abs(target.getBoundingClientRect().top - offset) <= 1
        if (!reachedEnd.current && landed) requested.current = null
        return
      }
      requested.current = null
      // Near the end, short sections may never reach the reading line.
      // Leave each one a small interval before the last section reaches the bottom.
      const current = sections.filter((section, index) => {
        const fromEnd = sections.length - 1 - index
        return section.getBoundingClientRect().top <= offset + 6 || remaining <= fromEnd * 80 + 2
      }).at(-1)
      setActive(current?.id ?? 'profile')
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
      reachedEnd.current = false
      requested.current = sections.find(section => '#' + section.id === location.hash) ?? null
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
    requested.current = sections.find(section => '#' + section.id === location.hash) ?? null
    update()
    requested.current?.scrollIntoView({ block: 'start' })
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

  function followSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const id = event.currentTarget.hash.slice(1)
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    const offset = (header.current?.offsetHeight ?? 0) + 8
    const top = target.getBoundingClientRect().top
    const atBottom = document.documentElement.scrollHeight - innerHeight - window.scrollY <= 2
    reachedEnd.current = atBottom && top >= offset - 1
    const landed = id === 'profile' ? window.scrollY <= 1 : Math.abs(top - offset) <= 1
    requested.current = reachedEnd.current || !landed ? target : null
    setActive(id)
    const hash = '#' + id
    if (location.hash !== hash) history.pushState(null, '', hash)
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    if (id === 'profile') window.scrollTo({ top: 0, behavior })
    else target.scrollIntoView({ block: 'start', behavior })
  }

  return (
    <header className="site-header" ref={header}>
      <div className="outer-shell site-toolbar">
        <GlassButton asChild material="tinted" className="site-brand bg-(--subtle)">
          <a href="#profile" onClick={followSection}>{profile.name}</a>
        </GlassButton>
        <nav className="site-nav" aria-label="Page sections">
          <div className="site-tabs relative isolate" role="tablist" aria-label="Primary navigation"
            data-glass-host="" onKeyDown={navigateTabs}>
            <GlassLens value={active} orientation="horizontal" />
            {items.map(item => {
              const selected = active === item.value
              return (
                <a key={item.value} href={item.href} onClick={followSection} role="tab"
                  aria-selected={selected} aria-controls={item.value} tabIndex={selected ? 0 : -1}>
                  {selected && <span data-glass-highlight="" aria-hidden="true" />}
                  <span className="relative z-20">{item.label}</span>
                </a>
              )
            })}
          </div>
        </nav>
        <ThemeButton />
      </div>
    </header>
  )
}
