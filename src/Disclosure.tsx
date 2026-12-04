import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

type DisclosureProps = {
  open: boolean
  onToggle: () => void
  label: string
  hint?: string
  id: string
  children: ReactNode
  buttonAtEnd?: boolean
}

export function Disclosure({ open, onToggle, label, hint, id, children, buttonAtEnd = false }: DisclosureProps) {
  const panel = useRef<HTMLDivElement>(null)
  const initialOpen = useRef(open)
  const lastOpen = useRef(open)
  const motion = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    const element = panel.current!
    element.inert = !open
    if (lastOpen.current === open) return
    lastOpen.current = open
    const from = element.getBoundingClientRect().height
    motion.current?.cancel()
    element.hidden = false
    const to = open ? element.scrollHeight : 0
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.hidden = !open
      return
    }
    const animation = element.animate([{ height: from + 'px' }, { height: to + 'px' }],
      { duration: 170, easing: 'ease-out' })
    motion.current = animation
    animation.onfinish = () => {
      element.hidden = !open
      motion.current = null
    }
  }, [open])
  useLayoutEffect(() => () => motion.current?.cancel(), [])

  const button = (
    <button className="disclosure-button" type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}>
      <Icon name="chevron" /><span>{label}</span>
      {!open && hint && <span className="disclosure-hint" aria-hidden="true">{hint}</span>}
    </button>
  )

  return <>
    {!buttonAtEnd && button}
    <div className="disclosure-panel" id={id} ref={panel} hidden={!initialOpen.current} aria-hidden={!open}>
      {children}
    </div>
    {buttonAtEnd && button}
  </>
}
