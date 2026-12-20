import { useEffect, useMemo, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { usePublicSite, submitPublicLead } from './usePublicSite'
import { scrollToSection } from './nav'
import { IMG, GALLERY, TESTIMONIALS, OFFERS, projectImage } from './media'
import { SiteIcon } from './icons'
import ProjectCard from './ProjectCard'
import LeadForm from './LeadForm'

const AMENITIES = [
  { icon: 'pool', title: 'Swimming Pool', text: 'Temperature-controlled pool & kids pool' },
  { icon: 'gym', title: 'Modern Gym', text: 'Fully equipped fitness centre' },
  { icon: 'club', title: 'Clubhouse', text: 'Party hall, indoor games & lounge' },
  { icon: 'kids', title: 'Kids Play Area', text: 'Safe, soft-floored play zones' },
  { icon: 'shield', title: '24/7 Security', text: 'CCTV, intercom & gated entry' },
  { icon: 'power', title: 'Power Backup', text: '100% backup for common areas' },
  { icon: 'tree', title: 'Landscaped Garden', text: 'Jogging track & green podium' },
  { icon: 'car', title: 'Covered Parking', text: 'Dedicated parking with EV points' },
]

const NEARBY = [
  ['Railway Station', '15 min drive'],
  ['International Airport', '25 min drive'],
  ['Schools & Colleges', 'Within 2 km'],
  ['Hospitals & Malls', 'Within 3 km'],
]

function useReveal(deps) {
  useEffect(() => {
    const els = document.querySelectorAll('.ws .reveal:not(.in)')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in')
            obs.unobserve(en.target)
          }
        }),
      { threshold: 0.12 },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function SiteHome() {
  const { company, properties, loading } = usePublicSite()
  const [params] = useSearchParams()
  const [projectId, setProjectId] = useState(params.get('project') || '')
  const [filter, setFilter] = useState('All')
  const [details, setDetails] = useState(null)
  const name = company?.name || 'InfraDesk'
  const tel = (company?.phone || '').replace(/\s/g, '')

  const types = useMemo(() => ['All', ...new Set(properties.map((p) => p.type).filter(Boolean))], [properties])
  const shown = filter === 'All' ? properties : properties.filter((p) => p.type === filter)
  const totalUnits = properties.reduce((s, p) => s + (Number(p.units) || 0), 0)

  useReveal([properties.length, filter])

  const enquire = (id) => {
    setDetails(null)
    setProjectId(id || '')
    setTimeout(() => scrollToSection('contact'), 50)
  }

  return (
    <>
      <section id="home" className="ws-hero" style={{ backgroundImage: `url(${IMG.hero})` }}>
        <div className="ws-container">
          <span className="ws-eyebrow">Real Estate Developer · Premium Homes</span>
          <h1>
            Live Where Luxury
            <br />
            Meets Comfort.
          </h1>
          <p>{name} builds premium apartments, villas and commercial spaces in the city's most connected neighbourhoods — with quality, transparency and on-time possession.</p>
          <div className="ws-hero__cta">
            <a href="#projects" className="ws-btn ws-btn--gold" onClick={(e) => (e.preventDefault(), scrollToSection('projects'))}>
              Explore Projects
            </a>
            <a href="#contact" className="ws-btn ws-btn--ghost" onClick={(e) => (e.preventDefault(), scrollToSection('contact'))}>
              Book a Site Visit
            </a>
          </div>
        </div>
        <span className="ws-scroll-cue" aria-hidden />
      </section>

      <div className="ws-container ws-quick">
        <QuickEnquiry properties={properties} />
      </div>

      <section id="about" className="ws-section">
        <div className="ws-container ws-about">
          <div className="ws-about__media reveal">
            <img src={IMG.about} alt="Our completed project" loading="lazy" />
            <div className="ws-about__badge">
              <b>15+</b>
              <span>Years of trust</span>
            </div>
          </div>
          <div className="ws-about__text reveal">
            <span className="ws-eyebrow">About Us</span>
            <h2 className="ws-h2">Building Landmarks, Delivering Dreams</h2>
            <p className="ws-about__lead">{company?.tagline || 'Building dreams, delivering homes.'}</p>
            <p>
              {name} is a trusted real estate developer creating homes and workspaces that stand the test of time. Every project is RERA registered, Vastu-friendly and
              designed for natural light, ventilation and community living.
            </p>
            <p>From choosing the right location to the final handover, we focus on quality construction, transparent pricing and complete legal clarity.</p>
            <div className="ws-stats">
              <div>
                <b>{properties.length || 10}+</b>
                <span>Projects</span>
              </div>
              <div>
                <b>{totalUnits || 500}+</b>
                <span>Homes</span>
              </div>
              <div>
                <b>2K+</b>
                <span>Families</span>
              </div>
            </div>
            <a href="#contact" className="ws-btn ws-btn--outline" onClick={(e) => (e.preventDefault(), scrollToSection('contact'))}>
              Talk to Our Expert
            </a>
          </div>
        </div>
      </section>

      <section id="projects" className="ws-section ws-section--white">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Our Projects</span>
            <h2>Signature Residences</h2>
            <p>Handpicked locations, premium specifications and flexible payment plans.</p>
          </div>
          {types.length > 2 ? (
            <div className="ws-tabs">
              {types.map((t) => (
                <button key={t} type="button" className={`ws-tab${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>
                  {t}
                </button>
              ))}
            </div>
          ) : null}
          {loading ? <p style={{ textAlign: 'center', color: 'var(--ws-muted)' }}>Loading projects…</p> : null}
          <div className="ws-grid">
            {shown.map((p, i) => (
              <ProjectCard key={p.id} p={p} index={i} onDetails={setDetails} onEnquire={enquire} />
            ))}
          </div>
        </div>
      </section>

      <section id="amenities" className="ws-section">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Lifestyle</span>
            <h2>World-Class Amenities</h2>
            <p>Everything your family needs, right within the community.</p>
          </div>
          <div className="ws-amenities">
            {AMENITIES.map((a) => (
              <div key={a.title} className="ws-amenity reveal">
                <div className="ws-amenity__icon">{SiteIcon[a.icon]()}</div>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-spotlight" style={{ backgroundImage: `url(${IMG.spotlight})` }}>
        <div className="ws-container">
          <div className="ws-spotlight__box reveal">
            <span className="ws-eyebrow">Weekend Special</span>
            <h2 className="ws-h2">Visit Your Future Home This Weekend</h2>
            <div className="ws-spotlight__offer">Free pick-up & drop · Complimentary lunch</div>
            <p>Walk through our sample flats, explore the amenities and get an exclusive on-site booking discount.</p>
            <div className="ws-hero__cta" style={{ justifyContent: 'flex-start' }}>
              <a href="#contact" className="ws-btn ws-btn--gold" onClick={(e) => (e.preventDefault(), scrollToSection('contact'))}>
                Book Free Site Visit
              </a>
              {tel ? (
                <a href={`tel:${tel}`} className="ws-btn ws-btn--ghost">
                  Call {company.phone}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="ws-section ws-section--white">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Gallery</span>
            <h2>A Glimpse Inside</h2>
            <p>Interiors, amenities and finished projects — tap any photo to enlarge.</p>
          </div>
          <Gallery />
        </div>
      </section>

      <section className="ws-section ws-section--dark">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Client Voices</span>
            <h2>What Our Home Owners Say</h2>
          </div>
          <Testimonials />
        </div>
      </section>

      <section className="ws-section">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Special Offers</span>
            <h2>Exclusive Booking Benefits</h2>
            <p>Limited-period offers on select projects. T&C apply.</p>
          </div>
          <div className="ws-offers">
            {OFFERS.map((o) => (
              <article key={o.title} className="ws-offer reveal">
                <img src={o.img} alt="" loading="lazy" />
                <div className="ws-offer__body">
                  <span className="ws-offer__tag">{o.tag}</span>
                  <h3>{o.title}</h3>
                  <p>{o.text}</p>
                  <button type="button" className="ws-btn ws-btn--gold ws-btn--sm" onClick={() => enquire('')}>
                    Claim Offer
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="location" className="ws-section ws-section--white">
        <div className="ws-container ws-location">
          <div className="reveal">
            <span className="ws-eyebrow">Find Us</span>
            <h2 className="ws-h2">Our Location</h2>
            <div className="ws-location__name">{name}</div>
            <p className="ws-location__addr">{company?.address || 'City Centre'}</p>
            <ul className="ws-near">
              {NEARBY.map(([k, v]) => (
                <li key={k}>
                  <b>{k}</b> — {v}
                </li>
              ))}
            </ul>
            <a
              className="ws-btn ws-btn--outline"
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(company?.address || name)}`}
              target="_blank"
              rel="noreferrer"
            >
              Get Directions
            </a>
          </div>
          <iframe
            className="ws-map reveal"
            title="Office location map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(company?.address || name)}&z=14&output=embed`}
          />
        </div>
      </section>

      <section id="contact" className="ws-section ws-section--dark">
        <div className="ws-container">
          <div className="ws-head reveal">
            <span className="ws-eyebrow">Book a Visit</span>
            <h2>Let's Find Your Home</h2>
            <p>Fill in the form and our property expert will call you back within 24 hours.</p>
          </div>
          <div className="ws-contact">
            <div className="ws-info">
              {company?.phone ? (
                <a className="ws-info__item" href={`tel:${tel}`}>
                  <span className="ws-info__icon">{SiteIcon.phone()}</span>
                  <div>
                    <b>Call Us</b>
                    <span>{company.phone}</span>
                  </div>
                </a>
              ) : null}
              {company?.email ? (
                <a className="ws-info__item" href={`mailto:${company.email}`}>
                  <span className="ws-info__icon">{SiteIcon.mail()}</span>
                  <div>
                    <b>Email</b>
                    <span>{company.email}</span>
                  </div>
                </a>
              ) : null}
              {company?.address ? (
                <div className="ws-info__item">
                  <span className="ws-info__icon">{SiteIcon.pin()}</span>
                  <div>
                    <b>Sales Office</b>
                    <span>{company.address}</span>
                  </div>
                </div>
              ) : null}
              <div className="ws-info__item">
                <span className="ws-info__icon">{SiteIcon.clock()}</span>
                <div>
                  <b>Office Hours</b>
                  <span>Mon – Sun, 9:30 AM – 7:30 PM</span>
                </div>
              </div>
            </div>
            <div className="ws-panel">
              <h3 style={{ margin: '0 0 4px', fontSize: 28 }}>Send an Enquiry</h3>
              <p style={{ color: 'var(--ws-muted)', margin: '0 0 18px', fontSize: 15 }}>Fields marked * are required.</p>
              <LeadForm key={projectId} properties={properties} defaultPropertyId={projectId} submitLabel="Book My Site Visit" />
            </div>
          </div>
        </div>
      </section>

      {details ? <ProjectModal p={details} index={properties.indexOf(details)} onClose={() => setDetails(null)} onEnquire={enquire} /> : null}
    </>
  )
}

function QuickEnquiry({ properties }) {
  const [form, setForm] = useState({ name: '', phone: '', propertyId: '', website: '' })
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      await submitPublicLead({ ...form, message: 'Quick call-back request from website hero.' })
      setState('done')
    } catch (err) {
      setError(err.message)
      setState('idle')
    }
  }

  if (state === 'done') {
    return (
      <div className="ws-quick__card">
        <div className="ws-quick__done">✓ Thank you, {form.name.split(' ')[0]}! Our expert will call you shortly.</div>
      </div>
    )
  }

  return (
    <form className="ws-quick__card" onSubmit={submit}>
      <div>
        <label htmlFor="q-name">Your Name</label>
        <input id="q-name" required minLength={2} maxLength={80} value={form.name} onChange={set('name')} placeholder="Full name" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="q-phone">Mobile</label>
        <input id="q-phone" required type="tel" maxLength={20} value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="q-project">Project</label>
        <select id="q-project" value={form.propertyId} onChange={set('propertyId')}>
          <option value="">Any project</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="ws-hp" aria-hidden>
        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>
      <button type="submit" className="ws-btn ws-btn--gold" style={{ borderRadius: 8 }} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Get Call Back'}
      </button>
      {error ? <div className="ws-form__error" style={{ gridColumn: '1 / -1' }}>{error}</div> : null}
    </form>
  )
}

function Gallery() {
  const [idx, setIdx] = useState(-1)
  const open = idx >= 0
  const n = GALLERY.length

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setIdx(-1)
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % n)
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, n])

  return (
    <>
      <div className="ws-gallery">
        {GALLERY.map((g, i) => (
          <button key={g.src} type="button" className="reveal" onClick={() => setIdx(i)} aria-label={`Open ${g.title}`}>
            <img src={g.src} alt={g.title} loading="lazy" />
            <span>{g.title}</span>
          </button>
        ))}
      </div>
      {open ? (
        <div className="ws-lightbox" onClick={() => setIdx(-1)} role="dialog" aria-modal="true">
          <img src={GALLERY[idx].src.replace('w=900', 'w=1600')} alt={GALLERY[idx].title} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="ws-lightbox__btn" style={{ top: 14, right: 14 }} aria-label="Close" onClick={() => setIdx(-1)}>
            ×
          </button>
          <button type="button" className="ws-lightbox__btn prev" style={{ left: 24, top: '50%' }} aria-label="Previous" onClick={(e) => (e.stopPropagation(), setIdx((i) => (i - 1 + n) % n))}>
            ‹
          </button>
          <button type="button" className="ws-lightbox__btn next" style={{ right: 24, top: '50%' }} aria-label="Next" onClick={(e) => (e.stopPropagation(), setIdx((i) => (i + 1) % n))}>
            ›
          </button>
          <div className="ws-lightbox__caption">
            {GALLERY[idx].title} · {idx + 1} / {n}
          </div>
        </div>
      ) : null}
    </>
  )
}

function Testimonials() {
  const [i, setI] = useState(0)
  const n = TESTIMONIALS.length
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000)
    return () => clearInterval(t)
  }, [i, n])
  const t = TESTIMONIALS[i]
  return (
    <div className="ws-quote">
      <div className="ws-quote__stars">★★★★★</div>
      <blockquote key={i}>"{t.quote}"</blockquote>
      <div className="ws-quote__person">
        <img src={t.img} alt="" />
        <div>
          <b>{t.name}</b>
          <span>{t.place}</span>
        </div>
      </div>
      <div className="ws-quote__nav">
        <button type="button" className="ws-arrow" aria-label="Previous" onClick={() => setI((x) => (x - 1 + n) % n)}>
          ‹
        </button>
        {TESTIMONIALS.map((_, k) => (
          <button key={k} type="button" className={`ws-dot${k === i ? ' active' : ''}`} aria-label={`Testimonial ${k + 1}`} onClick={() => setI(k)} />
        ))}
        <button type="button" className="ws-arrow" aria-label="Next" onClick={() => setI((x) => (x + 1) % n)}>
          ›
        </button>
      </div>
    </div>
  )
}

function ProjectModal({ p, index, onClose, onEnquire }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const specs = [
    ['Type', p.type],
    ['Price', p.price],
    ['Area', p.area],
    ['Possession', p.possession],
    ['Status', p.status],
    ['Units left', p.availableUnits],
  ].filter(([, v]) => v != null && v !== '')

  return (
    <div className="ws-modal" onClick={onClose} role="dialog" aria-modal="true">
      <div className="ws-modal__card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="ws-modal__close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <img src={projectImage(p, Math.max(index, 0), 1200)} alt={p.name} />
        <div className="ws-modal__body">
          <span className="ws-eyebrow">{p.type}</span>
          <h3>{p.name}</h3>
          <div className="ws-card__loc">📍 {p.location}</div>
          {p.description ? <p style={{ margin: 0, color: 'var(--ws-muted)' }}>{p.description}</p> : null}
          <div className="ws-specs">
            {specs.map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          {Array.isArray(p.amenities) && p.amenities.length ? (
            <ul className="ws-card__list">
              {p.amenities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          ) : null}
          <button type="button" className="ws-btn ws-btn--gold" style={{ marginTop: 'auto', borderRadius: 8 }} onClick={() => onEnquire(p.id)}>
            Enquire About This Project
          </button>
        </div>
      </div>
    </div>
  )
}

export function SiteProjects() {
  return <Navigate to="/site#projects" replace />
}

export function SiteAbout() {
  return <Navigate to="/site#about" replace />
}

export function SiteContact() {
  const [params] = useSearchParams()
  const project = params.get('project')
  return <Navigate to={project ? `/site?project=${encodeURIComponent(project)}#contact` : '/site#contact'} replace />
}
