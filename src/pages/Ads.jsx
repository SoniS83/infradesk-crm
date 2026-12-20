import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, btnGold, btnGhost, btnSmall, btnDangerSmall, inputStyle, stageColor, stageBg } from '../utils/constants'
import { AD_PLATFORMS, AD_PLATFORM_BY_ID, adFormUrl } from '../utils/adPlatforms'

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 5 }

function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const el = document.createElement('textarea')
  el.value = text
  document.body.appendChild(el)
  el.select()
  document.execCommand('copy')
  el.remove()
  return Promise.resolve()
}

export default function Ads() {
  const { ads, leads } = useCRM()
  const { can } = useAuth()
  const [creating, setCreating] = useState(false)

  const leadsByAd = useMemo(() => {
    const map = {}
    for (const l of leads) if (l.adId) map[l.adId] = (map[l.adId] || 0) + 1
    return map
  }, [leads])

  const byPlatform = AD_PLATFORMS.map((p) => ({
    ...p,
    count: leads.filter((l) => l.source === p.source).length,
  }))
  const maxPlatform = Math.max(...byPlatform.map((p) => p.count), 1)

  const adLeads = leads
    .filter((l) => l.adId)
    .sort((a, b) => String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date)))
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const thisWeek = adLeads.filter((l) => new Date(l.createdAt || l.date).getTime() >= weekAgo).length
  const won = adLeads.filter((l) => l.stage === 'Won').length

  return (
    <div>
      <TopBar
        title="Ads"
        subtitle="Create ad lead forms and track every platform"
        actions={
          can('ads', 'create') ? (
            <button type="button" style={btnGold} onClick={() => setCreating(true)}>
              + Create new ad
            </button>
          ) : null
        }
      />
      <div className="page-content">
        <div className="kpi-grid">
          <Kpi label="Active ads" value={ads.filter((a) => a.status === 'Active').length} />
          <Kpi label="Leads from ads" value={adLeads.length} />
          <Kpi label="Ad leads this week" value={thisWeek} />
          <Kpi label="Ad leads won" value={won} />
        </div>

        <div className="stack-md" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)', gap: 16, marginBottom: 20 }}>
          <Panel title="Leads by platform">
            {byPlatform.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: p.gradient, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  {p.icon(16)}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: COLORS.text, fontWeight: 600 }}>{p.label}</span>
                    <span style={{ color: COLORS.textMuted, fontWeight: 700 }}>{p.count}</span>
                  </div>
                  <div style={{ height: 8, background: COLORS.offWhite, borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${(p.count / maxPlatform) * 100}%`, height: '100%', background: p.color, borderRadius: 999, transition: 'width .4s' }} />
                  </div>
                </div>
              </div>
            ))}
          </Panel>

          <Panel title="Latest leads from ad forms">
            {adLeads.length ? (
              <div className="table-scroll">
                <table style={{ fontSize: 13, minWidth: 420 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '6px 8px' }}>Name</th>
                      <th style={{ padding: '6px 8px' }}>Phone</th>
                      <th style={{ padding: '6px 8px' }}>Source</th>
                      <th style={{ padding: '6px 8px' }}>Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adLeads.slice(0, 8).map((l) => (
                      <tr key={l.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                        <td style={{ padding: '9px 8px', fontWeight: 600 }}>{l.name}</td>
                        <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>{l.phone}</td>
                        <td style={{ padding: '9px 8px' }}>{l.source}</td>
                        <td style={{ padding: '9px 8px' }}>
                          <span style={{ padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 650, color: stageColor(l.stage), background: stageBg(l.stage), whiteSpace: 'nowrap' }}>
                            {l.stage}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ color: COLORS.textMuted, fontSize: 13 }}>
                No ad leads yet. Create an ad, share its form link, and new enquiries will appear here and in Leads.
              </div>
            )}
          </Panel>
        </div>

        <div style={{ fontWeight: 700, color: COLORS.navy, margin: '4px 0 12px', fontSize: 16 }}>Your ads</div>
        {ads.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}>
            {ads.map((ad) => (
              <AdCard key={ad.id} ad={ad} leadCount={leadsByAd[ad.id] || 0} />
            ))}
          </div>
        ) : (
          <div style={{ background: COLORS.white, border: `1px dashed ${COLORS.border}`, borderRadius: 14, padding: 28, textAlign: 'center', color: COLORS.textMuted }}>
            No ads yet. Click <b>Create new ad</b> and pick a platform to get a ready-to-share lead form link.
          </div>
        )}
      </div>

      {creating ? <CreateAdModal onClose={() => setCreating(false)} /> : null}
    </div>
  )
}

function AdCard({ ad, leadCount }) {
  const { updateAd, deleteAd, properties } = useCRM()
  const { can } = useAuth()
  const { success, error } = useNotify()
  const p = AD_PLATFORM_BY_ID[ad.platform] || AD_PLATFORMS[0]
  const url = adFormUrl(ad.slug)
  const property = properties.find((x) => String(x.id) === String(ad.propertyId))
  const active = ad.status === 'Active'

  const toggle = async () => {
    try {
      await updateAd(ad.id, { status: active ? 'Paused' : 'Active' })
      success(active ? 'Ad paused — form link disabled' : 'Ad activated')
    } catch (e) {
      error(e.message)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${ad.name}"? Its form link will stop working. Leads already captured stay in Leads.`)) return
    try {
      await deleteAd(ad.id)
      success('Ad deleted')
    } catch (e) {
      error(e.message)
    }
  }

  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: p.gradient, color: '#fff', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
        {p.icon(26)}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 11, opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>{p.label} ad</div>
          <div style={{ fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ad.name}</div>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: 'rgba(255,255,255,0.22)' }}>
          {ad.status}
        </span>
      </div>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
          <span style={{ color: COLORS.textMuted }}>{property ? property.name : 'All projects'}</span>
          <span style={{ fontWeight: 700, color: COLORS.navy, whiteSpace: 'nowrap' }}>{leadCount} lead{leadCount === 1 ? '' : 's'}</span>
        </div>
        <div style={{ fontSize: 12, color: COLORS.text, lineHeight: 1.4 }}>{ad.headline}</div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', background: COLORS.offWhite, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '6px 8px' }}>
          <code style={{ flex: 1, minWidth: 0, fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: COLORS.navyLight }}>{url}</code>
          <button
            type="button"
            style={btnSmall}
            onClick={() => copyText(url).then(() => success('Form link copied'))}
          >
            Copy
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
          <a href={url} target="_blank" rel="noreferrer" style={{ ...btnSmall, textDecoration: 'none' }}>
            Open form
          </a>
          {can('ads', 'edit') ? (
            <button type="button" style={btnSmall} onClick={toggle}>
              {active ? 'Pause' : 'Activate'}
            </button>
          ) : null}
          {can('ads', 'delete') ? (
            <button type="button" style={btnDangerSmall} onClick={remove}>
              Delete
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function CreateAdModal({ onClose }) {
  const { properties, addAd } = useCRM()
  const { success, error } = useNotify()
  const [platform, setPlatform] = useState(null)
  const [created, setCreated] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', propertyId: '', headline: '', description: '', offer: '', budget: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const pick = (p) => {
    const month = new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
    setPlatform(p)
    setForm((f) => ({ ...f, name: `${p.label} ${month}`, headline: p.cta }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const item = await addAd({ ...form, platform: platform.id, budget: Number(form.budget) || 0 })
      setCreated(item)
      success(`${platform.label} ad created`)
    } catch (err) {
      error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.55)', zIndex: 80, display: 'grid', placeItems: 'center', padding: 14 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(640px, 100%)', maxHeight: '92dvh', overflow: 'auto', background: COLORS.white, borderRadius: 16, padding: 'clamp(16px, 4vw, 26px)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: COLORS.navy }}>
              {created ? 'Your form link is ready' : platform ? `New ${platform.label} ad` : 'Choose ad platform'}
            </div>
            <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 3 }}>
              {created
                ? 'Paste this link in your ad. Every submission lands in Leads as a New Lead.'
                : platform
                  ? `Leads from this form are tagged as "${platform.source}"`
                  : 'Each platform gets its own form link and lead source'}
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} style={{ ...btnGhost, padding: '6px 11px' }}>
            ✕
          </button>
        </div>

        {created ? (
          <CreatedStep ad={created} onClose={onClose} />
        ) : !platform ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 170px), 1fr))', gap: 12 }}>
            {AD_PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => pick(p)}
                style={{ border: 'none', borderRadius: 14, background: p.gradient, color: '#fff', padding: '20px 14px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: 'inherit', boxShadow: '0 6px 18px rgba(10,22,40,0.12)' }}
              >
                {p.icon(40)}
                <span style={{ fontWeight: 700, fontSize: 15 }}>{p.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={submit} className="stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12, background: platform.gradient, color: '#fff', borderRadius: 12, padding: '12px 14px' }}>
              {platform.icon(30)}
              <div style={{ flex: 1, fontWeight: 700 }}>{platform.label}</div>
              <button type="button" onClick={() => setPlatform(null)} style={{ ...btnSmall, background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)' }}>
                Change
              </button>
            </div>
            <div>
              <label style={labelStyle}>Ad name *</label>
              <input required style={inputStyle} value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Project</label>
              <select style={inputStyle} value={form.propertyId} onChange={(e) => set('propertyId', e.target.value)}>
                <option value="">All projects</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Form headline *</label>
              <input required style={inputStyle} value={form.headline} onChange={(e) => set('headline', e.target.value)} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Description</label>
              <textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={form.description} placeholder="2 & 3 BHK homes with clubhouse, 5 min from Ring Road…" onChange={(e) => set('description', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Offer badge</label>
              <input style={inputStyle} value={form.offer} placeholder="Free site visit + ₹1L off" onChange={(e) => set('offer', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Ad budget (₹)</label>
              <input type="number" min="0" style={inputStyle} value={form.budget} onChange={(e) => set('budget', e.target.value)} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
              <button type="button" style={btnGhost} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" style={btnGold} disabled={saving}>
                {saving ? 'Creating…' : 'Create form link'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function CreatedStep({ ad, onClose }) {
  const { success } = useNotify()
  const p = AD_PLATFORM_BY_ID[ad.platform]
  const url = adFormUrl(ad.slug)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: p.gradient, color: '#fff', borderRadius: 12, padding: 14 }}>
        {p.icon(34)}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700 }}>{ad.name}</div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>Source: {ad.source}</div>
        </div>
      </div>
      <div style={{ background: COLORS.offWhite, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, wordBreak: 'break-all', fontFamily: 'ui-monospace, monospace', fontSize: 13, color: COLORS.navyLight }}>
        {url}
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <a href={url} target="_blank" rel="noreferrer" style={{ ...btnGhost, textDecoration: 'none' }}>
          Preview form
        </a>
        <button type="button" style={btnGhost} onClick={() => copyText(url).then(() => success('Form link copied'))}>
          Copy link
        </button>
        <button type="button" style={btnGold} onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  )
}

function Kpi({ label, value }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
      <div style={{ fontSize: 12, color: COLORS.textMuted }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.navy, marginTop: 4 }}>{value}</div>
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18, minWidth: 0 }}>
      <div style={{ fontWeight: 650, color: COLORS.navy, marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  )
}
