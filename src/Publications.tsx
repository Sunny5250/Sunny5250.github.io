import { ControlGlass } from './ControlGlass'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Disclosure } from './Disclosure'
import { ContentLink } from './ContentLink'
import { Icon } from './Icon'
import { anchorFor, jumpToAnchor, prepareAnchor } from './anchors'
import { papers, profile, type Paper } from './data'
import './publications.css'

type OpenFigure = (index: number, opener: HTMLElement, viaPointer: boolean) => void
type IndexedPaper = { paper: Paper; index: number }
type RowProps = IndexedPaper & { eager: boolean; onOpenFigure: OpenFigure }

const catalogue = papers.map((paper, index) => ({ paper, index }))
const firstAuthor = catalogue.filter(({ paper }) => paper.role === 'first-author')
const coauthored = catalogue.filter(({ paper }) => paper.role === 'co-author')
const recent = coauthored.slice(0, 2)
const older = coauthored.slice(2)

function FigurePreview({ paper, index, eager, onOpenFigure }: RowProps) {
  const [ready, setReady] = useState(false)
  const zoom = useRef<HTMLButtonElement>(null)
  const { figure } = paper
  function open(viaPointer: boolean) {
    if (zoom.current) onOpenFigure(index, zoom.current, viaPointer)
  }
  return (
    <figure className="publication-figure">
      <a className="publication-image-link" href={figure.href} tabIndex={-1}
        style={{ aspectRatio: `${figure.width} / ${figure.height}` }}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
          event.preventDefault()
          open(event.detail !== 0)
        }}>
        <img src={figure.src} width={figure.width} height={figure.height} alt={figure.alt}
          data-ready={ready || undefined}
          loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onLoad={event => {
            const image = event.currentTarget
            void image.decode().catch(() => undefined).then(() => setReady(true))
          }} onError={({ currentTarget: image }) => {
            if (image.getAttribute('src') !== figure.href) image.setAttribute('src', figure.href)
            else setReady(true)
          }} />
      </a>
      <div className="publication-zoom">
        <button data-glass-host="" ref={zoom} type="button" className="glass-control size-8 bg-(--control) text-(--secondary) [&_svg]:size-3.5"
          title="Zoom figure" aria-label={`Zoom figure for ${paper.title}`} aria-haspopup="dialog"
          onClick={event => open(event.detail !== 0)}>
          <ControlGlass />
          <Icon name="zoom" />
        </button>
      </div>
    </figure>
  )
}

function PublicationList({ entries, eager, onOpenFigure }: {
  entries: IndexedPaper[]; eager: boolean; onOpenFigure: OpenFigure
}) {
  return (
    <ul className="publication-list">
      {entries.map(({ paper, index }) => (
        <li key={paper.id}>
          <article className="publication" id={paper.id} tabIndex={-1}>
            <div className="publication-information">
              <div className="publication-meta">
                <span className="publication-venue">{paper.venue}</span>
                {paper.id === 'publication-lin2025survey' && <span className="survey-note">Survey</span>}
              </div>
              <h4 className="publication-title"><ContentLink href={paper.titleHref}>{paper.title}</ContentLink></h4>
              <p className="publication-authors">
                {paper.authors.map((author, position) => (
                  <Fragment key={author + position}>
                    {position > 0 && ' '}
                    <span className="publication-author">
                      {author === profile.name ? <strong>{author}</strong> : author}
                      {position < paper.authors.length - 1 && ','}
                    </span>
                  </Fragment>
                ))}
              </p>
              <ul className="publication-resources" aria-label={`Links for ${paper.title}`}>
                {paper.links.map(link => <li key={link.label}><ContentLink href={link.href}>{link.label}</ContentLink></li>)}
              </ul>
            </div>
            <FigurePreview paper={paper} index={index} eager={eager} onOpenFigure={onOpenFigure} />
          </article>
        </li>
      ))}
    </ul>
  )
}

export function Publications({ onOpenFigure }: { onOpenFigure: OpenFigure }) {
  const [expanded, setExpanded] = useState(false)
  const [target, setTarget] = useState<{ id: string; focus: boolean } | null>(null)

  useEffect(() => {
    function reveal(hash: string, focus: boolean) {
      const paper = papers.find(item => '#' + item.id === hash)
      if (!paper) return
      if (older.some(entry => entry.paper === paper)) setExpanded(true)
      setTarget({ id: paper.id, focus })
    }
    function followHash() { reveal(location.hash, false) }
    function followLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#publication-"]') : null
      if (!link) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(history.state, '', link.hash)
      reveal(link.hash, true)
    }
    function loadPrintFigures() {
      document.querySelectorAll<HTMLImageElement>('.publication-figure img[loading="lazy"]').forEach(image => { image.loading = 'eager' })
    }
    document.addEventListener('click', followLink)
    window.addEventListener('hashchange', followHash)
    window.addEventListener('beforeprint', loadPrintFigures)
    followHash()
    return () => {
      document.removeEventListener('click', followLink)
      window.removeEventListener('hashchange', followHash)
      window.removeEventListener('beforeprint', loadPrintFigures)
    }
  }, [])

  useLayoutEffect(() => {
    if (!target) return
    const arrival = new AbortController()
    let idleTimer: number | undefined
    let highlight: Animation | undefined
    const frame = requestAnimationFrame(async () => {
      const paper = document.getElementById(target.id)
      if (!paper) return
      // Scrolling a row inside an expanding disclosure otherwise targets its clipped position.
      const animations = paper.closest('.disclosure-panel')?.getAnimations() ?? []
      await Promise.allSettled(animations.map(animation => animation.finished))
      if (arrival.signal.aborted) return
      const landing = anchorFor(paper)
      const smooth = target.focus && !matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!smooth) {
        jumpToAnchor(landing)
        if (target.focus) paper.focus({ preventScroll: true })
        return
      }

      prepareAnchor(landing)
      const margin = parseFloat(getComputedStyle(landing).scrollMarginTop)
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const destination = Math.min(maxY, Math.max(0, window.scrollY + landing.getBoundingClientRect().top - margin))
      const checkArrival = () => {
        window.clearTimeout(idleTimer)
        if (Math.abs(window.scrollY - destination) > 1) {
          // If scrolling stops short, leave focus with the visitor.
          idleTimer = window.setTimeout(() => arrival.abort(), 250)
          return
        }
        arrival.abort()
        if (location.hash !== '#' + paper.id) return
        paper.focus({ preventScroll: true })
        highlight = paper.animate(
          [{ backgroundColor: 'var(--accent-soft)' }, { backgroundColor: 'transparent' }],
          { duration: 1200, easing: 'ease-out' },
        )
      }
      document.addEventListener('scroll', checkArrival, { passive: true, signal: arrival.signal })
      landing.scrollIntoView({ block: 'start', behavior: 'smooth' })
      checkArrival()
    })
    return () => {
      arrival.abort()
      window.clearTimeout(idleTimer)
      cancelAnimationFrame(frame)
      highlight?.cancel()
    }
  }, [target])

  return (
    <section className="publications" id="publications" aria-labelledby="publications-heading">
      <div className="section-head">
        <h2 className="section-heading" id="publications-heading">Publications</h2>
      </div>

      <div className="publication-group" id="first-author-publications" role="group" aria-labelledby="first-author-heading">
        <h3 className="publication-group-heading" id="first-author-heading">First-Author Papers</h3>
        <div className="group-card">
          <PublicationList entries={firstAuthor} eager onOpenFigure={onOpenFigure} />
        </div>
      </div>

      <div className="publication-group" id="coauthored-publications" role="group" aria-labelledby="coauthored-heading">
        <h3 className="publication-group-heading" id="coauthored-heading">Co-Authored Papers</h3>
        <div className="group-card">
          <PublicationList entries={recent} eager={false} onOpenFigure={onOpenFigure} />
          <Disclosure id="archived-publications" open={expanded}
            label={`${expanded ? 'Hide' : 'Show'} older papers (${older.length})`}
            onToggle={() => setExpanded(open => !open)}>
            <PublicationList entries={older} eager={expanded} onOpenFigure={onOpenFigure} />
          </Disclosure>
        </div>
      </div>
    </section>
  )
}
