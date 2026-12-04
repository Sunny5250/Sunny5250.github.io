import { Button, SegmentedControl } from 'glisse'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Disclosure } from './Disclosure'
import { Icon } from './Icon'
import { papers, profile, type Paper } from './data'
import './publications.css'

type OpenFigure = (index: number, opener: HTMLElement, viaPointer: boolean) => void
type IndexedPaper = { paper: Paper; index: number }
type RowProps = IndexedPaper & { eager: boolean; onOpenFigure: OpenFigure }
type Filter = 'all' | 'first-author'

const catalogue = papers.map((paper, index) => ({ paper, index }))
const firstAuthor = catalogue.filter(({ paper }) => paper.role === 'first-author')
const coauthored = catalogue.filter(({ paper }) => paper.role === 'co-author')
const recent = coauthored.slice(0, 2)
const older = coauthored.slice(2)
const filterItems = [
  { label: `All (${papers.length})`, value: 'all' },
  { label: `First-Author (${firstAuthor.length})`, value: 'first-author' },
]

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
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
          event.preventDefault()
          open(event.detail !== 0)
        }}>
        <img src={figure.src} width={figure.width} height={figure.height} alt={figure.alt}
          data-glisse-backdrop="" data-ready={ready || undefined}
          loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onLoad={event => {
            const image = event.currentTarget
            void image.decode().catch(() => undefined).then(() => setReady(true))
          }} onError={() => setReady(true)} />
      </a>
      <div className="publication-zoom">
        <Button ref={zoom} size="sm" icon={<Icon name="zoom" />}
          aria-label={`Zoom figure for ${paper.title}`} aria-haspopup="dialog"
          onClick={event => open(event.detail !== 0)}>Zoom</Button>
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
              <h4 className="publication-title"><a href={paper.titleHref}>{paper.title}</a></h4>
              <p className="publication-authors">
                {paper.authors.map((author, position) => (
                  <span key={author + position}>
                    {author === profile.name ? <strong>{author}</strong> : author}
                    {position < paper.authors.length - 1 && ', '}
                  </span>
                ))}
              </p>
              <ul className="publication-resources" aria-label={`Links for ${paper.title}`}>
                {paper.links.map(link => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}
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
  const [filter, setFilter] = useState<Filter>('all')
  const [expanded, setExpanded] = useState(false)
  const [target, setTarget] = useState<{ id: string; focus: boolean } | null>(null)
  const showAll = filter === 'all'
  const section = useRef<HTMLElement>(null)
  const filterBar = useRef<HTMLDivElement>(null)
  const firstGroup = useRef<HTMLDivElement>(null)

  function chooseFilter(value: string) {
    const next = value === 'first-author' ? 'first-author' : 'all'
    // After hiding the co-authors, keep a matching paper in view.
    if (next === 'first-author' && filterBar.current && firstGroup.current &&
        firstGroup.current.getBoundingClientRect().bottom <= filterBar.current.getBoundingClientRect().bottom) {
      section.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    setFilter(next)
  }

  useEffect(() => {
    function reveal(hash: string, focus: boolean) {
      const paper = papers.find(item => '#' + item.id === hash)
      if (!paper) return
      if (paper.role === 'co-author') setFilter('all')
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
    let cancelled = false
    const frame = requestAnimationFrame(async () => {
      const paper = document.getElementById(target.id)
      // Scrolling a row inside an expanding disclosure otherwise targets its clipped position.
      const animations = paper?.closest('.disclosure-panel')?.getAnimations() ?? []
      await Promise.allSettled(animations.map(animation => animation.finished))
      if (cancelled) return
      paper?.scrollIntoView({ block: 'start' })
      if (target.focus) paper?.focus({ preventScroll: true })
    })
    return () => { cancelled = true; cancelAnimationFrame(frame) }
  }, [target])

  return (
    <section ref={section} className="publications" id="publications" aria-labelledby="publications-heading">
      <h2 className="section-heading publications-heading" id="publications-heading">Publications</h2>
      <SegmentedControl ref={filterBar} className="publication-filters" size="md" aria-label="Filter publications"
        items={filterItems} value={filter} onValueChange={chooseFilter} />

      <div ref={firstGroup} className="publication-group" id="first-author-publications" role="group" aria-labelledby="first-author-heading">
        <h3 className="publication-group-heading" id="first-author-heading">First-Author Papers</h3>
        <div className="group-card" data-glisse-backdrop="">
          <PublicationList entries={firstAuthor} eager onOpenFigure={onOpenFigure} />
        </div>
      </div>

      <div className="publication-group" id="coauthored-publications" role="group" aria-labelledby="coauthored-heading" hidden={!showAll}>
        <h3 className="publication-group-heading" id="coauthored-heading">Co-Authored Papers</h3>
        <div className="group-card" data-glisse-backdrop="">
          <PublicationList entries={recent} eager={false} onOpenFigure={onOpenFigure} />
          <Disclosure id="archived-publications" open={expanded}
            label={`${expanded ? 'Hide' : 'Show'} ${older.length} more papers (ICRA 2025 & 2024 archive)`}
            hint="ECCV · ACM MM · IJCAI" onToggle={() => setExpanded(open => !open)}>
            <PublicationList entries={older} eager={expanded && showAll} onOpenFigure={onOpenFigure} />
          </Disclosure>
        </div>
      </div>
    </section>
  )
}
