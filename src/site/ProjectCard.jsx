import { projectImage } from './media'

export default function ProjectCard({ p, index, onDetails, onEnquire }) {
  const amenities = Array.isArray(p.amenities) ? p.amenities.slice(0, 4) : []
  return (
    <article className="ws-card reveal">
      <div className="ws-card__media">
        <img src={projectImage(p, index)} alt={p.name} loading="lazy" />
        {p.status ? <span className="ws-card__badge">{p.status}</span> : null}
        <div>
          <div className="ws-card__type">{p.type}</div>
          {p.price ? <div className="ws-card__price-tag">{p.price}</div> : null}
        </div>
      </div>
      <div className="ws-card__body">
        <h3>{p.name}</h3>
        <div className="ws-card__loc">📍 {p.location}</div>
        <div className="ws-card__meta">
          {p.area ? <span className="ws-chip">{p.area}</span> : null}
          {p.possession ? <span className="ws-chip">Possession {p.possession}</span> : null}
          {p.availableUnits != null ? <span className="ws-chip">{p.availableUnits} units left</span> : null}
        </div>
        {amenities.length ? (
          <ul className="ws-card__list">
            {amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        ) : null}
        <div className="ws-card__actions">
          <button type="button" className="ws-btn ws-btn--outline" onClick={() => onDetails?.(p)}>
            View Details
          </button>
          <button type="button" className="ws-btn ws-btn--gold" style={{ borderRadius: 6 }} onClick={() => onEnquire?.(p.id)}>
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  )
}
