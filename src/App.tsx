import { useEffect, useRef, useState } from 'react'
import { Navigation } from './Navigation'
import { Intro, News, Credentials } from './Sections'
import { Publications } from './Publications'
import { papers } from './data'

type FigureViewer = typeof import('./Gallery').Gallery

export function App() {
  const [figureIndex, setFigureIndex] = useState<number | null>(null)
  const [Gallery, setGallery] = useState<FigureViewer | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    function resumeKeyboardFocus(event: KeyboardEvent | FocusEvent) {
      const control = opener.current
      if (!control || (event.type === 'focusin' && document.querySelector('.gallery-dialog'))) return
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

  async function openFigure(index: number, control: HTMLElement, viaPointer = true) {
    opener.current?.removeAttribute('data-figure-pointer-focus')
    opener.current = control
    control.toggleAttribute('data-figure-pointer-focus', viaPointer)
    control.focus({ preventScroll: true })
    setLoadFailed(false)
    setFigureIndex(index)
    if (!Gallery) {
      try {
        const viewer = await import('./Gallery')
        setGallery(() => viewer.Gallery)
      } catch {
        // A tab left open across a deployment may reference an expired chunk.
        setLoadFailed(true)
      }
    }
  }

  function closeFigure() {
    setFigureIndex(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navigation />
      <main className="outer-shell page-content" id="main-content" tabIndex={-1}>
        <Intro />
        <News />
        <Publications onOpenFigure={openFigure} />
        <Credentials />
      </main>
      <footer className="outer-shell"><div className="site-footer">
        <span>© 2026 Yuxuan Lin</span>
        <span>Shanghai, China</span>
      </div></footer>
      {Gallery ? (
        <Gallery index={figureIndex} onIndexChange={setFigureIndex} onClose={closeFigure} />
      ) : figureIndex !== null && (
        loadFailed ? (
          <div className="viewer-fallback group-card" role="alert">
            Preview unavailable. <a href={papers[figureIndex].figure.href} target="_blank" rel="noopener noreferrer">Open original</a>
            <button type="button" onClick={closeFigure}>Dismiss</button>
          </div>
        ) : <span role="status" className="sr-only">Loading figure viewer</span>
      )}
    </>
  )
}
