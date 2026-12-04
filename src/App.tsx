import { useEffect, useRef, useState } from 'react'
import { Navigation } from './Navigation'
import { Intro, News, Credentials } from './Sections'
import { Publications } from './Publications'
import { Gallery } from './Gallery'

export function App() {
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
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navigation />
      <main className="outer-shell page-content" id="main-content" data-glisse-backdrop="" tabIndex={-1}>
        <Intro />
        <News />
        <Publications onOpenFigure={openFigure} />
        <Credentials />
      </main>
      <footer className="outer-shell"><div className="site-footer">
        <span>© 2026 Yuxuan Lin</span>
        <span>Shanghai, China</span>
      </div></footer>
      <Gallery index={figureIndex} onIndexChange={setFigureIndex} onClose={closeFigure} />
    </>
  )
}
