import type { ReactNode } from 'react'

export function ContentLink({ href, children }: { href: string; children: ReactNode }) {
  const url = new URL(href, document.baseURI)
  const external = (url.protocol === 'https:' || url.protocol === 'http:') && url.origin !== window.location.origin

  return <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
    {children}
  </a>
}
