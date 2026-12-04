import { Button } from 'glisse'
import { useEffect, useRef, useState } from 'react'
import { awards, education, news, profile, service } from './data'
import type { NewsItem } from './data'
import { Icon } from './Icon'
import './sections.css'

const contactIcons = ['mail', 'scholar', 'github'] as const

export function Intro() {
  return (
    <section className="profile-masthead" id="profile" aria-labelledby="profile-heading">
      <div className="portrait-frame">
        <img {...profile.portrait} className="profile-portrait" {...{ fetchpriority: 'high' }} />
      </div>
      <header className="profile-identity">
        <h1 id="profile-heading" className="profile-name">
          <span>{profile.name}</span>{' '}
          <span className="profile-name-zh" lang="zh-Hans">{profile.nameZh}</span>
        </h1>
        <p className="profile-position">{profile.position}</p>
        <p className="profile-affiliation">{profile.affiliation}</p>
      </header>
      <div className="profile-about">
        <dl className="profile-research">
          <dt>Research interests</dt>
          <dd>{profile.research.map((topic, index) => (
            <span key={topic}>{index > 0 && ' '}<span className="research-topic">{topic}</span>{index < profile.research.length - 1 && ','}</span>
          ))}</dd>
        </dl>
        <p className="profile-biography">
          {profile.biographyBeforeAdvisor}
          <a href={profile.advisor.href}>{profile.advisor.label}</a>
          {profile.biographyAfterAdvisor}
        </p>
      </div>
      <ul className="profile-links" aria-label="Contact and academic profiles">
        {profile.contacts.map((contact, index) => (
          <li key={contact.label}>
            <a
              href={contact.href}
              target={contact.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
            >
              <Icon name={contactIcons[index]} />
              {contact.label}
            </a>
          </li>
        ))}
      </ul>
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
      <h2 className="section-heading" id="news-heading">News</h2>
      <div className="news-content">
        <ul className="news-list">
          {recent.map((item) => <NewsEntry key={item.venue} item={item} />)}
        </ul>
        <Button
          size="lg"
          className="news-archive-toggle"
          icon={<Icon name="chevron" />}
          aria-expanded={showArchive}
          aria-controls="news-archive"
          onClick={() => setShowArchive((open) => !open)}
        >
          {showArchive ? 'Hide older news' : 'Show older news'} ({archive.length})
        </Button>
        <ul className="news-archive-list" id="news-archive" ref={archiveRef} hidden={!showArchive}>
          {archive.map((item) => <NewsEntry key={item.venue} item={item} />)}
        </ul>
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education" aria-labelledby="education-heading">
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
    </section>
  )
}

function AwardsAndService() {
  return (
    <section id="awards" aria-labelledby="awards-heading">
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
