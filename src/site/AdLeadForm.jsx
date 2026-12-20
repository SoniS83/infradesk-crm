import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import LeadForm from './LeadForm'
import { propertyMedia } from './usePublicSite'
import { AD_PLATFORM_BY_ID } from '../utils/adPlatforms'
import './site.css'

export default function AdLeadForm() {
  const { slug } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    fetch(`/api/public/forms/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(body.error || 'Form not found')
        return body
      })
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [slug])

  useEffect(() => {
    if (data) document.title = `${data.headline} | ${data.company?.name || 'Enquiry'}`
  }, [data])

  if (error) {
    return (
      <div className="ws ws-adpage" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
        <div className="ws-panel" style={{ textAlign: 'center', maxWidth: 420 }}>
          <h2 className="ws-serif" style={{ margin: '0 0 8px', color: '#0a1628' }}>
            Form unavailable
          </h2>
          <p style={{ margin: 0, color: '#6b768a' }}>{error}</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="ws ws-adpage" style={{ display: 'grid', placeItems: 'center' }}>Loading…</div>
  }

  const platform = AD_PLATFORM_BY_ID[data.platform] || AD_PLATFORM_BY_ID.instagram
  const p = data.property

  return (
    <div className="ws ws-adpage">
      <section className="ws-adpage__hero" style={{ background: platform.gradient }}>
        <div className="ws-container">
          <span className="ws-adpage__platform">
            {platform.icon(18)} {data.company?.name || 'InfraDesk'} × {platform.label}
          </span>
          <h1>{data.headline}</h1>
          {data.description ? <p>{data.description}</p> : null}
          {data.offer ? <span className="ws-adpage__offer">🎁 {data.offer}</span> : null}
        </div>
      </section>

      <div className="ws-container ws-adpage__body">
        <div className="ws-panel">
          <h2 className="ws-serif" style={{ margin: '0 0 4px', color: '#0a1628', fontSize: 28, fontWeight: 600 }}>
            Get details & best price
          </h2>
          <div style={{ color: '#6b768a', fontSize: 14, marginBottom: 18 }}>Fill the form — our expert will call you shortly.</div>
          <LeadForm formSlug={data.slug} accent={platform.color} submitLabel="Get a call back" />
        </div>

        {p ? (
          <div className="ws-adpage__project">
            <div className="ws-card__media" style={propertyMedia(p, 1)}>
              {p.status ? <span className="ws-card__badge">{p.status}</span> : null}
              <div>
                <div className="ws-card__type">{p.type}</div>
                <div className="ws-serif" style={{ fontSize: 26, fontWeight: 600 }}>
                  {p.name}
                </div>
              </div>
            </div>
            <div className="ws-card__body">
              <div className="ws-card__loc">📍 {p.location}</div>
              {p.price ? <div className="ws-card__price">{p.price}</div> : null}
              {p.description ? <div style={{ fontSize: 14, color: '#4a566b', lineHeight: 1.6 }}>{p.description}</div> : null}
              <div className="ws-card__meta">
                {p.area ? <span className="ws-chip">{p.area}</span> : null}
                {p.possession ? <span className="ws-chip">Possession {p.possession}</span> : null}
                {(Array.isArray(p.amenities) ? p.amenities : []).map((a) => (
                  <span key={a} className="ws-chip">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="ws-panel">
            <h3 className="ws-serif" style={{ margin: '0 0 10px', color: '#0a1628', fontSize: 24 }}>
              Why {data.company?.name || 'us'}?
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 2, color: '#4a566b' }}>
              <li>RERA registered projects</li>
              <li>Prime locations with great connectivity</li>
              <li>Easy home loan assistance</li>
              <li>Free site visit with pick-up & drop</li>
            </ul>
          </div>
        )}
      </div>

      <div className="ws-adpage__brand">
        {data.company?.name}
        {data.company?.rera ? ` · RERA ${data.company.rera}` : ''}
      </div>
    </div>
  )
}
