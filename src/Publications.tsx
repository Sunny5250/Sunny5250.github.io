import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Glass, SegmentedControl } from 'glisse'
import { papers, profile, type Paper } from './data'
import './publications.css'

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'first-author', label: `First-Author (${papers.filter(paper => paper.role === 'first-author').length})` },
  { value: 'anomaly-detection', label: 'Anomaly Detection', compactLabel: 'Anomaly Det.' },
  { value: 'generation', label: 'Generation' },
]

const filterItems = filterOptions.map(({ value, label, compactLabel }) => ({
  value,
  label: (
    <span className="publication-filter-label">
      {compactLabel ? <>
        <span className="publication-filter-wide">{label}</span>
        <span className="publication-filter-compact">{compactLabel}</span>
      </> : label}
    </span>
  ),
}))

// Glisse 1.0 accepts a visual label per item but does not forward an accessible name.
function nameFilterOptions(control: HTMLDivElement | null) {
  control?.querySelectorAll('[role="radio"]').forEach((option, index) => {
    option.setAttribute('aria-label', filterOptions[index].label)
  })
}

type IndexedPaper = { paper: Paper; index: number }
type OpenFigure = (index: number, opener: HTMLElement) => void

const indexedPapers: IndexedPaper[] = papers.map((paper, index) => ({ paper, index }))

function paperFromHash(hash: string) {
  return papers.find(paper => `#${paper.id}` === hash)
}

function matchesFilter(paper: Paper, filter: string) {
  return filter === 'all' || paper.role === filter || paper.tags.some(tag => tag === filter)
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

function FigurePreview({ paper, index, eager, onOpenFigure }: IndexedPaper & { eager: boolean; onOpenFigure: OpenFigure }) {
  const [ready, setReady] = useState(false)
  const zoom = useRef<HTMLButtonElement>(null)
  const figure = paper.figure
  const open = () => {
    if (zoom.current) onOpenFigure(index, zoom.current)
  }

  return (
    <figure className="publication-figure">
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
          onClick={open}
          draggable={false}
        />
      </div>
      <div className="publication-zoom">
        <Button
          ref={zoom}
          size="sm"
          icon={zoomIcon}
          aria-label={`Zoom figure for ${paper.title}`}
          aria-haspopup="dialog"
          onClick={open}
        >
          {paper.role === 'first-author' ? 'Zoom' : undefined}
        </Button>
      </div>
    </figure>
  )
}

function Publication({ paper, index, eager = false, onOpenFigure }: IndexedPaper & { eager?: boolean; onOpenFigure: OpenFigure }) {
  const first = paper.role === 'first-author'
  const figure = <FigurePreview paper={paper} index={index} eager={eager} onOpenFigure={onOpenFigure} />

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
  const [{ filter, archiveOpen }, setBrowseState] = useState({ filter: 'all', archiveOpen: false })
  const [target, setTarget] = useState<{ id: string; focus: boolean } | null>(null)
  const allArchiveOpen = useRef(false)

  const matches = indexedPapers.filter(({ paper }) => matchesFilter(paper, filter))
  const hasFirstAuthor = matches.some(({ paper }) => paper.role === 'first-author')
  const hasCoauthor = matches.some(({ paper }) => paper.role === 'co-author')
  const archiveMatches = matches.filter(({ paper }) => paper.archived).length

  function changeFilter(value: string) {
    if (value === filter) return
    setBrowseState({
      filter: value,
      archiveOpen: value === 'all'
        ? allArchiveOpen.current
        : papers.some(paper => paper.archived && matchesFilter(paper, value)),
    })
  }

  function toggleArchive() {
    const open = !archiveOpen
    if (filter === 'all') allArchiveOpen.current = open
    setBrowseState({ filter, archiveOpen: open })
  }

  useEffect(() => {
    function showPaper(hash: string, focus: boolean) {
      const paper = paperFromHash(hash)
      if (!paper) return
      setBrowseState(current => {
        const nextFilter = matchesFilter(paper, current.filter) ? current.filter : 'all'
        return {
          filter: nextFilter,
          archiveOpen: paper.archived || (nextFilter === current.filter ? current.archiveOpen : allArchiveOpen.current),
        }
      })
      if (paper.archived) allArchiveOpen.current = true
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
          <span className="publication-count" aria-live="polite">{matches.length} {matches.length === 1 ? 'paper' : 'papers'}</span>
        </div>
        <div className="publication-filter-wrap">
          <SegmentedControl
            className="publication-filters"
            size="lg"
            ref={nameFilterOptions}
            aria-label="Filter publications"
            items={filterItems}
            value={filter}
            onValueChange={changeFilter}
          />
        </div>
      </header>

      <div className="publication-group" id="first-author-publications" role="group" aria-labelledby="first-author-heading" hidden={!hasFirstAuthor}>
        <h3 className="publication-group-heading" id="first-author-heading">First-author Papers</h3>
        <ul className="featured-publications">
          {indexedPapers.filter(({ paper }) => paper.role === 'first-author').map(({ paper, index }) => (
            <li key={paper.id} hidden={!matchesFilter(paper, filter)}>
              <Glass variant="regular" className="featured-publication-panel">
                <Publication paper={paper} index={index} onOpenFigure={onOpenFigure} />
              </Glass>
            </li>
          ))}
        </ul>
      </div>

      <div className="publication-group" id="coauthored-publications" role="group" aria-labelledby="coauthored-heading" hidden={!hasCoauthor}>
        <Glass variant="regular" className="coauthored-panel">
          <h3 className="publication-group-heading" id="coauthored-heading">Co-authored Papers</h3>
          <ul className="coauthored-list">
            {indexedPapers.filter(({ paper }) => paper.role === 'co-author' && !paper.archived).map(({ paper, index }) => (
              <li key={paper.id} hidden={!matchesFilter(paper, filter)}>
                <Publication paper={paper} index={index} onOpenFigure={onOpenFigure} />
              </li>
            ))}
          </ul>
          <div className="publications-archive" hidden={!archiveMatches}>
            <div className="publication-archive-header">
              <Button
                size="md"
                icon={<DisclosureIcon expanded={archiveOpen} />}
                aria-expanded={archiveOpen}
                aria-controls="archived-publications"
                onClick={toggleArchive}
              >
                {archiveOpen ? 'Hide' : 'Show'} {archiveMatches} {archiveMatches === 1 ? 'paper' : 'papers'} from 2024
              </Button>
              <span className="publication-archive-venues">ECCV · ACM MM · IJCAI</span>
            </div>
            <ul className="coauthored-list archived-publications" id="archived-publications" hidden={!archiveOpen}>
              {indexedPapers.filter(({ paper }) => paper.archived).map(({ paper, index }) => {
                const visible = matchesFilter(paper, filter)
                return (
                  <li key={paper.id} hidden={!visible}>
                    <Publication paper={paper} index={index} eager={archiveOpen && visible} onOpenFigure={onOpenFigure} />
                  </li>
                )
              })}
            </ul>
          </div>
        </Glass>
      </div>
    </section>
  )
}
