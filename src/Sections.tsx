import { GlassButton } from '@/components/liquid-glass'
import { useEffect, useRef, useState } from 'react'
import { awards, education, news, profile, service, type NewsItem } from './data'
import { Disclosure } from './Disclosure'
import { ContentLink } from './ContentLink'
import { ControlGlass } from './ControlGlass'
import { Icon } from './Icon'
import './sections.css'

// Keep the glass notification code out of the reading path.
const loadNotifications = () => import('@/components/liquid-glass/glass-toast').catch(() => null)

function ProfileActions() {
  const [email, scholar, github] = profile.contacts
  const address = email.href.slice('mailto:'.length)
  const [copied, setCopied] = useState(false)
  const [notifications, setNotifications] = useState<Awaited<ReturnType<typeof loadNotifications>>>(null)
  const resetTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  function prepareNotifications() {
    if (!notifications) void loadNotifications().then(setNotifications)
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      window.location.assign(email.href)
      return
    }
    setCopied(true)
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopied(false), 1800)
    // Keep the inline confirmation working even if the optional chunk fails.
    const notice = notifications ?? await loadNotifications()
    if (notice) {
      setNotifications(notice)
      notice.toast(`Copied ${address}`, { id: 'email-copied', duration: 2350, priority: 'polite' })
    }
  }

  return (
    <>
      <div className="profile-actions" aria-label="Contact and academic profiles" role="group">
        <GlassButton material="tinted" className="email-action bg-(--fill) text-white" title={address}
          icon={<Icon name="mail" />} iconPosition="start" onClick={copyEmail}
          onPointerEnter={prepareNotifications} onFocus={prepareNotifications}>
          {copied ? 'Copied' : email.label}
        </GlassButton>
        {[scholar, github].map(contact => {
          const isScholar = contact === scholar
          return (
            <a data-glass-host="" key={contact.href} className="glass-control h-10 bg-(--control) [&_svg]:size-4"
              href={contact.href} target="_blank" rel="noopener noreferrer" aria-label={contact.label}>
              <ControlGlass />
              <Icon name={isScholar ? 'scholar' : 'github'} />
              {isScholar ? 'Scholar' : contact.label}
            </a>
          )
        })}
      </div>
      {notifications && <notifications.GlassToaster side="bottom" align="center" maxVisible={1} gather={false} tint={0.88}
        className="w-[min(16.5rem,calc(100vw-2rem))]! text-center" aria-label="Copy confirmation" />}
    </>
  )
}

export function Intro() {
  return (
    <section className="group-card profile-card" id="profile" aria-labelledby="profile-heading">
      <picture className="portrait-frame">
        <source type="image/webp" srcSet="/assets/img/portrait.webp" />
        <img {...profile.portrait} className="profile-portrait" fetchPriority="high" />
      </picture>
      <div className="profile-identity">
        <h1 id="profile-heading" className="profile-name">
          <span>{profile.name}</span><span className="name-rule" aria-hidden="true" />
          <span className="profile-name-zh" lang="zh-Hans">{profile.nameZh}</span>
        </h1>
        <p className="profile-position">{profile.position}</p>
        <p className="profile-affiliation">{profile.affiliation}</p>
        <p className="print-address">{profile.contacts[0].href.slice('mailto:'.length)}</p>
      </div>
      <div className="profile-body">
        <p className="profile-research">
          My research focuses on <strong>computer vision</strong>, <strong>multimodal learning</strong>, and <strong>embodied AI</strong>.
        </p>
        <p className="profile-biography">
          {profile.biographyBeforeAdvisor}<ContentLink href={profile.advisor.href}>{profile.advisor.label}</ContentLink>{profile.biographyAfterAdvisor}
        </p>
      </div>
      <ProfileActions />
    </section>
  )
}

function SectionHead({ id, label }: { id: string; label: string }) {
  return <header className="section-head"><h2 className="section-heading" id={id}>{label}</h2></header>
}

function NewsEntry({ item }: { item: NewsItem }) {
  const { date, text, venue, link } = item
  const nameAt = link ? text.indexOf(link.label) : -1
  return (
    <li className="dated-row news-entry">
      <time dateTime={date} className="section-date">{date}</time>
      <p>
        {link && nameAt !== -1 ? <>{text.slice(0, nameAt)}<ContentLink href={link.href}>{link.label}</ContentLink>{text.slice(nameAt + link.label.length)}</> : text}
        {' '}<span className="news-outlet"><strong>{venue}</strong>.</span>
      </p>
    </li>
  )
}

const recentNews = news.filter(item => !item.archived)
const archivedNews = news.filter(item => item.archived)

export function News() {
  const [open, setOpen] = useState(false)
  return (
    <section id="news" aria-labelledby="news-heading">
      <SectionHead id="news-heading" label="News" />
      <div className="group-card">
        <ul className="news-list">{recentNews.map(item => <NewsEntry key={item.venue} item={item} />)}</ul>
        <Disclosure buttonAtEnd open={open} onToggle={() => setOpen(!open)} id="news-archive" hint="2024"
          label={`${open ? 'Hide' : 'Show'} older news (${archivedNews.length})`}>
          <ul className="news-list">{archivedNews.map(item => <NewsEntry key={item.venue} item={item} />)}</ul>
        </Disclosure>
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education" aria-labelledby="education-heading">
      <SectionHead id="education-heading" label="Education" />
      <ul className="group-card education-list">
        {education.map(university => (
          <li className="education-entry" key={university.name}>
            <div className="education-logo-frame">
              <picture>
                <source type="image/webp" srcSet={university.logoWebp} />
                <img {...university.logo} className="education-logo" loading="lazy" decoding="async" />
              </picture>
            </div>
            <div className="education-information">
              <h3><ContentLink href={university.href}>{university.name}</ContentLink></h3>
              <ul className="education-departments">
                {university.departments.map(department => <li key={department.href}><ContentLink href={department.href}>{department.label}</ContentLink></li>)}
              </ul>
              <ul className="education-stages">
                {university.stages.map(stage => (
                  <li className="education-stage" key={stage.program} data-current={stage.period.endsWith('Present') || undefined}>
                    <span className="education-program">{stage.program}</span>
                    <span className="education-period section-date">{stage.period}</span>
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

function AwardTitle({ title }: { title: string }) {
  const annual = title.match(/^(.*) (\(\d{4}–\d{4}\))$/)
  if (!annual) return <strong>{title}</strong>
  return <span className="annual-award">{annual[1]} <span>{annual[2]}</span></span>
}

function Awards() {
  return (
    <section id="awards" aria-labelledby="awards-heading">
      <SectionHead id="awards-heading" label="Awards" />
      <div className="group-card">
        {awards.map((group, index) => {
          const heading = index === 0 ? 'fudan-awards-heading' : 'ecust-awards-heading'
          return (
            <div className="award-group" role="group" aria-labelledby={heading} key={group.institution}>
              <h3 id={heading}>{group.institution}</h3>
              <ul className="award-list">
                {group.items.map(item => (
                  <li className="dated-row award-entry" key={item.title}>
                    <time dateTime={item.date} className="section-date">{item.date}</time>
                    <div className="award-description">
                      <AwardTitle title={item.title} />
                      {item.original && (
                        <span className="award-original" lang="zh-Hans" title={item.college}>
                          {item.original.split(' · ').map((phrase, index) => (
                            <span key={phrase}>{index > 0 && <span className="award-divider"> · </span>}{phrase}</span>
                          ))}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Service() {
  return (
    <section id="service" aria-labelledby="service-heading">
      <SectionHead id="service-heading" label="Service" />
      <div className="group-card service-row">
        <h3 id="conference-reviewer">{service.role}</h3>
        <ul className="service-list" aria-labelledby="conference-reviewer">
          {service.entries.map(entry => <li key={entry}>{entry}</li>)}
        </ul>
      </div>
    </section>
  )
}

export function Credentials() {
  return <><Education /><Awards /><Service /></>
}
