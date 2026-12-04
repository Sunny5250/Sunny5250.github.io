import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Glass, SegmentedControl } from 'glisse'
import { papers, profile, type Paper } from './data'
import './publications.css'

type IndexedPaper = { paper: Paper; index: number }
type OpenFigure = (index: number, opener: HTMLElement, viaPointer: boolean) => void
type Filter = 'all' | 'first-author'
type PreviewProps = IndexedPaper & { eager?: boolean; mobile: boolean; onOpenFigure: OpenFigure }

const indexedPapers: IndexedPaper[] = papers.map((paper, index) => ({ paper, index }))
const firstAuthorPapers = indexedPapers.filter(({ paper }) => paper.role === 'first-author')
const recentCoauthoredPapers = indexedPapers.filter(({ paper }) => paper.role === 'co-author' && !paper.archived)
const archivedPapers = indexedPapers.filter(({ paper }) => paper.archived)
const filterItems = [
  { value: 'all', label: 'All' },
  { value: 'first-author', label: `First-Author (${firstAuthorPapers.length})` },
]
const narrowScreen = '(max-width: 719px)'

function paperFromHash(hash: string) {
  return papers.find(paper => `#${paper.id}` === hash)
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="6.5" />
      <path d="m15 15 5 5M7 10h6M10 7v6" />
    </svg>
  )
}

const zoomIcon = <ZoomIcon />

function DisclosureIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg className={expanded ? 'publication-chevron-expanded' : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function FigurePreview({ paper, index, eager, mobile, onOpenFigure }: PreviewProps) {
  const [ready, setReady] = useState(false)
  const zoom = useRef<HTMLButtonElement>(null)
  const figure = paper.figure
  const open = (viaPointer: boolean) => {
    if (zoom.current) onOpenFigure(index, zoom.current, viaPointer)
  }

  return (
    <figure className="publication-figure" onClick={() => open(true)}>
      <div className="publication-image-slot" data-unloaded={paper.archived && !ready ? '' : undefined}>
        <img
          src={figure.src}
          alt={figure.alt}
          width={figure.width}
          height={figure.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={event => {
            const image = event.currentTarget
            image.decode().catch(() => undefined).then(() => setReady(true))
          }}
          onError={() => setReady(true)}
          draggable={false}
        />
      </div>
      <div className="publication-zoom">
        <Button
          ref={zoom}
          size={mobile ? 'lg' : 'sm'}
          icon={zoomIcon}
          aria-label={`Zoom figure for ${paper.title}`}
          aria-haspopup="dialog"
          onClick={event => {
            event.stopPropagation()
            open(event.detail !== 0)
          }}
        >
          {paper.role === 'first-author' ? 'Zoom' : undefined}
        </Button>
      </div>
    </figure>
  )
}

function Publication({ paper, index, eager, mobile, onOpenFigure }: PreviewProps) {
  const first = paper.role === 'first-author'
  const figure = <FigurePreview paper={paper} index={index} eager={eager} mobile={mobile} onOpenFigure={onOpenFigure} />

  return (
    <article className={first ? 'publication publication-featured' : 'publication publication-compact'} id={paper.id} tabIndex={-1}>
      {first && figure}
      <div className="publication-information">
        <div className="publication-meta">
          <span className="publication-venue">{paper.venue}</span>
          {first && <span className="publication-role">First Author</span>}
        </div>
        <h4 className="publication-title"><a href={paper.titleHref}>{paper.title}</a></h4>
        <p className="publication-authors">
          {paper.authors.map((author, position) => (
            <span key={`${author}-${position}`}>
              {author === profile.name ? <strong>{author}</strong> : author}
              {position < paper.authors.length - 1 && ', '}
            </span>
          ))}
        </p>
        <ul className="publication-resources" aria-label={`Resources for ${paper.title}`}>
          {paper.links.map(link => (
            <li key={link.label}><a href={link.href}>{link.label}</a></li>
          ))}
        </ul>
      </div>
      {!first && figure}
    </article>
  )
}

export function Publications({ onOpenFigure }: { onOpenFigure: OpenFigure }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [mobile, setMobile] = useState(() => window.matchMedia(narrowScreen).matches)
  const [target, setTarget] = useState<{ id: string; focus: boolean } | null>(null)
  const showAll = filter === 'all'
  const paperCount = showAll ? papers.length : firstAuthorPapers.length

  function changeFilter(value: string) {
    if (value === 'all' || value === 'first-author') setFilter(value)
  }

  useEffect(() => {
    const media = window.matchMedia(narrowScreen)
    const syncSize = () => setMobile(media.matches)
    media.addEventListener('change', syncSize)
    syncSize()
    return () => media.removeEventListener('change', syncSize)
  }, [])

  useEffect(() => {
    function showPaper(hash: string, focus: boolean) {
      const paper = paperFromHash(hash)
      if (!paper) return
      if (paper.role === 'co-author') setFilter('all')
      if (paper.archived) setArchiveOpen(true)
      setTarget({ id: paper.id, focus })
    }

    function followHash() {
      showPaper(window.location.hash, false)
    }

    function followLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#publication-"]') : null
      if (!link || !paperFromHash(link.hash)) return
      event.preventDefault()
      if (window.location.hash !== link.hash) window.history.pushState(window.history.state, '', link.hash)
      showPaper(link.hash, true)
    }

    document.addEventListener('click', followLink)
    window.addEventListener('hashchange', followHash)
    followHash()

    return () => {
      document.removeEventListener('click', followLink)
      window.removeEventListener('hashchange', followHash)
    }
  }, [])

  useLayoutEffect(() => {
    if (!target) return
    const frame = window.requestAnimationFrame(() => {
      const paper = document.getElementById(target.id)
      if (!paper) return
      paper.scrollIntoView({ block: 'start' })
      if (target.focus) paper.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [target])

  return (
    <section className="publications-section" id="publications" aria-labelledby="publications-heading">
      <header className="publications-header">
        <div className="publications-heading-group">
          <h2 className="section-heading" id="publications-heading">Publications</h2>
          <span className="publication-count" aria-live="polite">{paperCount} {paperCount === 1 ? 'paper' : 'papers'}</span>
        </div>
        <div className="publication-filter-wrap">
          <SegmentedControl
            className="publication-filters"
            size="lg"
            aria-label="Filter publications"
            items={filterItems}
            value={filter}
            onValueChange={changeFilter}
          />
        </div>
      </header>

      <div className="publication-group" id="first-author-publications" role="group" aria-labelledby="first-author-heading">
        <h3 className="publication-group-heading" id="first-author-heading">First-author Papers</h3>
        <ul className="featured-publications">
          {firstAuthorPapers.map(({ paper, index }) => (
            <li key={paper.id}>
              <Glass variant="regular" className="featured-publication-panel">
                <Publication paper={paper} index={index} mobile={mobile} onOpenFigure={onOpenFigure} />
              </Glass>
            </li>
          ))}
        </ul>
      </div>

      <div className="publication-group" id="coauthored-publications" role="group" aria-labelledby="coauthored-heading" hidden={!showAll}>
        <Glass variant="regular" className="coauthored-panel">
          <h3 className="publication-group-heading" id="coauthored-heading">Co-authored Papers</h3>
          <ul className="coauthored-list">
            {recentCoauthoredPapers.map(({ paper, index }) => (
              <li key={paper.id}>
                <Publication paper={paper} index={index} mobile={mobile} onOpenFigure={onOpenFigure} />
              </li>
            ))}
          </ul>
          <div className="publications-archive">
            <div className="publication-archive-header">
              <Button
                size={mobile ? 'lg' : 'md'}
                icon={<DisclosureIcon expanded={archiveOpen} />}
                aria-expanded={archiveOpen}
                aria-controls="archived-publications"
                onClick={() => setArchiveOpen(open => !open)}
              >
                {archiveOpen ? 'Hide' : 'Show'} {archivedPapers.length} {archivedPapers.length === 1 ? 'paper' : 'papers'} from 2024
              </Button>
              {!archiveOpen && <span className="publication-archive-venues">ECCV · ACM MM · IJCAI</span>}
            </div>
            <ul className="coauthored-list archived-publications" id="archived-publications" hidden={!archiveOpen}>
              {archivedPapers.map(({ paper, index }) => (
                <li key={paper.id}>
                  <Publication paper={paper} index={index} eager={archiveOpen && showAll} mobile={mobile} onOpenFigure={onOpenFigure} />
                </li>
              ))}
            </ul>
          </div>
        </Glass>
      </div>
    </section>
  )
}
