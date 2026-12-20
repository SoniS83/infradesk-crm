import { useEffect, useRef, useState } from 'react'
import { submitPublicLead } from './usePublicSite'

const BUDGETS = ['Under ₹50L', '₹50L – ₹80L', '₹80L – ₹1.2Cr', '₹1.2Cr – ₹2Cr', 'Above ₹2Cr']

export default function LeadForm({ properties = [], defaultPropertyId = '', formSlug, accent, submitLabel = 'Send enquiry', compact }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    budget: '',
    propertyId: defaultPropertyId,
    message: '',
    website: '',
  })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const successRef = useRef(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    if (status === 'done') successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [status])

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await submitPublicLead({ ...form, form: formSlug || undefined })
      setStatus('done')
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div className="ws-success" ref={successRef}>
        <div className="ws-success__tick">✓</div>
        <h3 className="ws-serif">Thank you, {form.name.split(' ')[0]}!</h3>
        <p>Our property expert will call you within 24 hours.</p>
      </div>
    )
  }

  const btnStyle = accent ? { background: accent, color: '#fff', boxShadow: 'none' } : undefined

  return (
    <form className="ws-form" onSubmit={submit} noValidate={false}>
      <div className="ws-full">
        <label htmlFor="lf-name">Full name *</label>
        <input id="lf-name" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="lf-phone">Mobile number *</label>
        <input id="lf-phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
      </div>
      <div>
        <label htmlFor="lf-email">Email</label>
        <input id="lf-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set('email')} placeholder="you@example.com" />
      </div>
      {!compact && properties.length > 0 && !formSlug ? (
        <div className="ws-full">
          <label htmlFor="lf-project">Interested project</label>
          <select id="lf-project" value={form.propertyId} onChange={set('propertyId')}>
            <option value="">Not sure yet</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.location}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div>
        <label htmlFor="lf-budget">Budget</label>
        <select id="lf-budget" value={form.budget} onChange={set('budget')}>
          <option value="">Select budget</option>
          {BUDGETS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="lf-city">City</label>
        <input id="lf-city" maxLength={50} autoComplete="address-level2" value={form.city} onChange={set('city')} placeholder="Surat" />
      </div>
      {!compact ? (
        <div className="ws-full">
          <label htmlFor="lf-msg">Message</label>
          <textarea id="lf-msg" rows={3} maxLength={1000} value={form.message} onChange={set('message')} placeholder="Tell us what you are looking for" />
        </div>
      ) : null}
      <div className="ws-hp" aria-hidden>
        <label htmlFor="lf-website">Website</label>
        <input id="lf-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>
      {error ? <div className="ws-full ws-form__error">{error}</div> : null}
      <div className="ws-full">
        <button type="submit" className={`ws-btn ${accent ? 'ws-btn--accent' : 'ws-btn--gold'}`} style={btnStyle} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : submitLabel}
        </button>
      </div>
      <div className="ws-full" style={{ fontSize: 11.5, color: '#8b95a8', textAlign: 'center' }}>
        We respect your privacy. Your details are only used to contact you about our projects.
      </div>
    </form>
  )
}
