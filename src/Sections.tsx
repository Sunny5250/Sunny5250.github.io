import { Button, Glass } from 'glisse'
import { useEffect, useRef, useState } from 'react'
import { awards, education, news, papers, profile, service } from './data'
import type { NewsItem } from './data'
import { Icon } from './Icon'
import './sections.css'

const contactIcons = ['mail', 'scholar', 'github'] as const
const directionPaths = [
  'M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12Z M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  'M12 3 2.5 8 12 13l9.5-5L12 3Z M2.5 12l9.5 5 9.5-5 M2.5 16l9.5 5 9.5-5',
  'M12 2.5 20.5 7v10L12 21.5 3.5 17V7L12 2.5Z M3.5 7l8.5 5 8.5-5 M12 12v9.5',
]

export function Intro() {
  const expectedYear = profile.biographyAfterAdvisor.match(/graduate in (\d{4})/)?.[1]
  const review = service.entries[0].replace(/ 20(\d{2})$/, " '$1")

  return (
    <section className="hero-bento" id="profile" aria-labelledby="profile-heading">
      <Glass variant="regular" className="intro-card">
        <div className="portrait-frame">
          <img {...profile.portrait} className="profile-portrait" {...{ fetchpriority: 'high' }} />
        </div>
        <div className="profile-identity">
          <h1 id="profile-heading" className="profile-name">
            <span>{profile.name}</span>{' '}
            <span className="profile-name-zh" lang="zh-Hans">{profile.nameZh}</span>
          </h1>
          <p className="profile-position">{profile.position}</p>
          <p className="profile-affiliation">{profile.affiliation}</p>
        </div>
        <p className="profile-biography">
          {profile.biographyBeforeAdvisor}
          <a href={profile.advisor.href}>{profile.advisor.label}</a>
          {profile.biographyAfterAdvisor}
        </p>
        <ul className="profile-links" aria-label="Contact and academic profiles">
          {profile.contacts.map((contact, index) => (
            <li key={contact.label}>
              <Button
                role="link"
                size="lg"
                aria-label={contact.label}
                variant={index === 0 ? 'filled' : 'glass'}
                icon={<Icon name={contactIcons[index]} />}
                onClick={() => {
                  if (contact.href.startsWith('mailto:')) window.location.assign(contact.href)
                  else window.open(contact.href, '_blank', 'noopener,noreferrer')
                }}
              >
                {contact.label === 'Google Scholar' ? (
                  <>
                    <span className="scholar-label">{contact.label}</span>
                    <span className="scholar-label-compact">Scholar</span>
                  </>
                ) : contact.label}
              </Button>
            </li>
          ))}
        </ul>
      </Glass>
      <Glass variant="regular" tint="rgb(228 240 255 / 0.22)" className="focus-card">
        <div className="focus-content">
          <header className="focus-heading">
            <h2>Research Focus</h2>
            <span className="focus-location">SHANGHAI · CN</span>
          </header>
          <ul className="research-directions">
            {profile.research.map((direction, index) => (
              <li key={direction}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  <path d={directionPaths[index]} />
                </svg>
                <span>{direction}</span>
                <span className="focus-index">{String(index + 1).padStart(2, '0')}</span>
              </li>
            ))}
          </ul>
        </div>
        <dl className="research-stats">
          <div><dt>Publications</dt><dd>{papers.length}</dd></div>
          <div><dt>Expected Ph.D.</dt><dd>{expectedYear}</dd></div>
          <div><dt>Reviewer</dt><dd>{review}</dd></div>
        </dl>
      </Glass>
    </section>
  )
}

function NewsEntry({ item }: { item: NewsItem }) {
  const { date, text, venue, link } = item
  const nameAt = link ? text.indexOf(link.label) : -1

  return (
    <li className="news-entry">
      <time dateTime={date} className="section-date">{date}</time>
      <p>
        {link && nameAt !== -1 ? (
          <>
            {text.slice(0, nameAt)}
            <a href={link.href}>{link.label}</a>
            {text.slice(nameAt + link.label.length)}
          </>
        ) : text}
        {' '}<strong>{venue}</strong>.
      </p>
    </li>
  )
}

export function News() {
  const [showArchive, setShowArchive] = useState(false)
  const archiveRef = useRef<HTMLUListElement>(null)
  const recent = news.filter((item) => !item.archived)
  const archive = news.filter((item) => item.archived)

  useEffect(() => {
    if (!showArchive || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fade = archiveRef.current?.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' })
    return () => fade?.cancel()
  }, [showArchive])

  return (
    <section className="latest-news" id="news" aria-labelledby="news-heading">
      <Glass variant="regular" className="section-panel">
        <header className="news-heading">
          <h2 className="section-heading" id="news-heading">Latest News</h2>
          <Button
            size="md"
            className="news-archive-toggle"
            icon={<Icon name="chevron" />}
            aria-expanded={showArchive}
            aria-controls="news-archive"
            onClick={() => setShowArchive((open) => !open)}
          >
            {showArchive ? 'Hide older news' : 'Show older news'} ({archive.length})
          </Button>
        </header>
        <ul className="news-grid">
          {recent.map((item) => <NewsEntry key={item.venue} item={item} />)}
        </ul>
        <ul className="news-archive-list" id="news-archive" ref={archiveRef} hidden={!showArchive}>
          {archive.map((item) => <NewsEntry key={item.venue} item={item} />)}
        </ul>
      </Glass>
    </section>
  )
}

function Education() {
  return (
    <section id="education" aria-labelledby="education-heading">
      <Glass variant="regular" className="section-panel education-panel">
        <h2 className="section-heading" id="education-heading">Education</h2>
        <ul className="education-list">
          {education.map((university) => (
            <li className="education-entry" key={university.name}>
              <img {...university.logo} className="education-logo" loading="lazy" decoding="async" />
              <div className="education-information">
                <h3><a href={university.href}>{university.name}</a></h3>
                <ul className="education-departments">
                  {university.departments.map((department) => (
                    <li key={department.href}><a href={department.href}>{department.label}</a></li>
                  ))}
                </ul>
                <ul className="education-stages">
                  {university.stages.map((stage) => (
                    <li key={stage.program}>
                      <span>{stage.program}</span>
                      <span className="section-date">{stage.period}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </Glass>
    </section>
  )
}

function AwardsAndService() {
  return (
    <section id="awards" aria-labelledby="awards-heading">
      <Glass variant="regular" className="section-panel awards-panel">
        <h2 className="section-heading" id="awards-heading">Awards &amp; Service</h2>
        {awards.map((group) => (
          <div className="award-group" key={group.institution}>
            <h3>{group.institution}</h3>
            <ul className="award-list">
              {group.items.map((item) => {
                const [institution, title] = item.original?.split(' · ') ?? []
                return (
                  <li key={item.title}>
                    <div className="award-title-line">
                      <strong>{item.title}</strong>
                      <time dateTime={item.date} className="section-date">{item.date}</time>
                    </div>
                    {institution && (
                      <p lang="zh-Hans" className="award-original">
                        {institution}{title && <>{' '}<span>· {title}</span></>}
                      </p>
                    )}
                    {!institution && item.college && <p className="award-college">{item.college}</p>}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        <div className="service-row" id="service">
          <h3>{service.role}</h3>
          <ul>
            {service.entries.map((entry) => <li key={entry}><strong>{entry}</strong></li>)}
          </ul>
        </div>
      </Glass>
    </section>
  )
}

export function Credentials() {
  return (
    <div className="credentials-bento">
      <Education />
      <AwardsAndService />
    </div>
  )
}
