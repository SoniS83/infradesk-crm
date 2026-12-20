import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { usePublicSite, submitPublicLead } from './usePublicSite'
import { NAV, scrollToSection, useSectionLink } from './nav'
import { SiteIcon } from './icons'
import './site.css'

export default function SiteLayout() {
  const { company } = usePublicSite()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const { pathname, hash } = useLocation()
  const go = useSectionLink()
  const name = company?.name || 'InfraDesk'
  const tel = (company?.phone || '').replace(/\s/g, '')
  const isHome = pathname === '/site' || pathname === '/site/'

  useEffect(() => {
    document.title = `${name} | Premium Homes & Projects`
  }, [name])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = hash.slice(1)
    let tries = 0
    const t = setInterval(() => {
      if (scrollToSection(id) || ++tries > 20) clearInterval(t)
    }, 100)
    return () => clearInterval(t)
  }, [pathname, hash])

  useEffect(() => {
    if (!isHome) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const t = setTimeout(() => NAV.forEach((n) => document.getElementById(n.id) && obs.observe(document.getElementById(n.id))), 300)
    return () => {
      clearTimeout(t)
      obs.disconnect()
    }
  }, [isHome])

  const navClick = (id) => (e) => {
    setOpen(false)
    go(id)(e)
  }

  return (
    <div className="ws">
      <header className={`ws-header${scrolled || open ? ' ws-header--scrolled' : ''}${isHome ? '' : ' ws-header--solid'}`}>
        <div className="ws-container ws-header__row">
          <a href="/site" className="ws-brand" onClick={navClick('home')}>
            <span className="ws-brand__mark">{company?.logo ? <img src={company.logo} alt="" /> : (company?.logoText || 'ID').slice(0, 2)}</span>
            <span className="ws-brand__name">{name}</span>
          </a>
          <button type="button" className={`ws-burger${open ? ' open' : ''}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span />
          </button>
          <nav className={`ws-nav${open ? ' open' : ''}`}>
            {NAV.map((n) => (
              <a key={n.id} href={n.id === 'home' ? '/site' : `/site#${n.id}`} className={`ws-nav__link${isHome && active === n.id ? ' active' : ''}`} onClick={navClick(n.id)}>
                {n.label}
              </a>
            ))}
            <a href="/site#contact" className="ws-btn ws-btn--gold ws-btn--sm" onClick={navClick('contact')}>
              Book Site Visit
            </a>
          </nav>
        </div>
      </header>

      <Outlet />

      <SiteFooter company={company} name={name} tel={tel} go={go} />

      <div className="ws-float">
        {tel ? (
          <a href={`tel:${tel}`} className="ws-btn ws-btn--dark ws-float__call">
            {SiteIcon.phone(18)} Call Now
          </a>
        ) : null}
        <a href="/site#contact" className="ws-btn ws-btn--gold" onClick={go('contact')}>
          Book Site Visit
        </a>
      </div>
    </div>
  )
}

function SiteFooter({ company, name, tel, go }) {
  const [phone, setPhone] = useState('')
  const [state, setState] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    setState('sending')
    try {
      await submitPublicLead({ name: 'Brochure request', phone, message: 'Requested project brochure & price list from website footer.' })
      setState('done')
    } catch {
      setState('error')
    }
  }

  return (
    <footer className="ws-footer">
      <div className="ws-container">
        <div className="ws-footer__grid">
          <div>
            <div className="ws-brand" style={{ marginBottom: 16 }}>
              <span className="ws-brand__mark">{(company?.logoText || 'ID').slice(0, 2)}</span>
              <span className="ws-brand__name">{name}</span>
            </div>
            <p style={{ margin: 0, maxWidth: 340 }}>{(company?.tagline || 'Building dreams, delivering homes').replace(/[.!]?$/, '.')} Premium apartments, villas and commercial spaces built with care.</p>
            {company?.rera ? <p style={{ margin: '10px 0 0', fontSize: 13 }}>RERA: {company.rera}</p> : null}
            <div className="ws-socials">
              {['instagram', 'facebook', 'youtube', 'linkedin'].map((s) => (
                <a key={s} href="#contact" aria-label={s} onClick={go('contact')}>
                  {SiteIcon[s]()}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4>Quick Links</h4>
            <div className="ws-footer__links">
              {NAV.map((n) => (
                <a key={n.id} href={`/site#${n.id}`} onClick={go(n.id)}>
                  {n.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4>Contact</h4>
            <div className="ws-footer__links">
              {company?.phone ? <a href={`tel:${tel}`}>{company.phone}</a> : null}
              {company?.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : null}
              {company?.address ? <span style={{ display: 'block', paddingTop: 4 }}>{company.address}</span> : null}
              <span style={{ display: 'block', paddingTop: 8 }}>Mon – Sun: 9:30 AM – 7:30 PM</span>
            </div>
          </div>
          <div>
            <h4>Get Brochure</h4>
            <p style={{ margin: 0 }}>Share your number and receive the latest brochure & price list on WhatsApp.</p>
            {state === 'done' ? (
              <p style={{ color: 'var(--ws-gold)', marginTop: 12, fontWeight: 700 }}>✓ Thanks! We will send it shortly.</p>
            ) : (
              <form className="ws-newsletter" onSubmit={submit}>
                <input type="tel" required minLength={10} maxLength={20} placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Mobile number" />
                <button type="submit" className="ws-btn ws-btn--gold" disabled={state === 'sending'}>
                  {state === 'sending' ? '…' : 'Send'}
                </button>
              </form>
            )}
            {state === 'error' ? <p style={{ color: '#ff8a7a', margin: '8px 0 0', fontSize: 14 }}>Please enter a valid mobile number.</p> : null}
          </div>
        </div>
        <div className="ws-footer__bottom">
          <span>
            © {new Date().getFullYear()} {name}. All rights reserved.
          </span>
          <Link to="/login">Staff login</Link>
        </div>
      </div>
    </footer>
  )
}
