import { useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, CITIES, btnGold, btnGhost, btnSmall, btnDangerSmall, inputStyle, cardStyle } from '../utils/constants'

const empty = {
  name: '',
  type: 'Apartment',
  location: '',
  price: '',
  priceMin: 0,
  priceMax: 0,
  units: 0,
  availableUnits: 0,
  status: 'Active',
  possession: '',
  area: '',
  amenities: [],
  description: '',
  agent: '',
  rera: '',
}

const TYPE_EMOJI = {
  Apartment: '🏢',
  Villa: '🏡',
  Commercial: '🏬',
  Plot: '📐',
}

export default function Properties() {
  const { properties, addProperty, updateProperty, deleteProperty } = useCRM()
  const { can } = useAuth()
  const { success, error } = useNotify()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)

  const openNew = () => {
    setForm({ ...empty, addedDate: new Date().toISOString().slice(0, 10) })
    setEditing('new')
  }

  const openEdit = (p) => {
    setForm({ ...p, amenities: (p.amenities || []).join(', ') })
    setEditing(p.id)
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        ...form,
        amenities: typeof form.amenities === 'string'
          ? form.amenities.split(',').map((s) => s.trim()).filter(Boolean)
          : form.amenities || [],
        units: Number(form.units) || 0,
        availableUnits: Number(form.availableUnits) || 0,
        priceMin: Number(form.priceMin) || 0,
        priceMax: Number(form.priceMax) || 0,
      }
      if (editing === 'new') {
        await addProperty(payload)
        success('Property added')
      } else {
        await updateProperty(editing, payload)
        success('Property updated')
      }
      setEditing(null)
    } catch (err) {
      error(err.message)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Remove this property?')) return
    try {
      await deleteProperty(id)
      success('Property removed')
    } catch (err) {
      error(err.message)
    }
  }

  return (
    <div>
      <TopBar
        title="Properties"
        subtitle="Inventory and availability"
        actions={
          can('properties', 'create') || can('properties', 'edit') ? (
            <button type="button" onClick={openNew} style={btnGold}>
              + Add property
            </button>
          ) : null
        }
      />
      <div className="responsive-grid-2">
        {properties.map((p) => {
          const total = Number(p.units) || 0
          const available = Number(p.availableUnits) || 0
          const sold = Math.max(0, total - available)
          const soldPct = total ? Math.round((sold / total) * 100) : 0
          return (
            <div key={p.id} style={{ ...cardStyle, padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', minWidth: 0 }}>
                  <div style={{ fontSize: 36, lineHeight: 1 }}>{TYPE_EMOJI[p.type] || '🏠'}</div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy }}>{p.name}</div>
                    <div style={{ fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 }}>
                      📍 {p.location} · {p.type}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 650,
                    color: COLORS.green,
                    background: COLORS.greenLight,
                    padding: '4px 10px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {p.status || 'Active'}
                </span>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.gold }}>{p.price}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>
                  Possession: {p.possession}
                </div>
              </div>

              <div
                style={{
                  marginTop: 18,
                  display: 'flex',
                  gap: 28,
                }}
              >
                {[
                  ['TOTAL', total],
                  ['AVAILABLE', available],
                  ['SOLD', sold],
                ].map(([lab, val]) => (
                  <div key={lab}>
                    <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, lineHeight: 1 }}>{val}</div>
                    <div
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.06em',
                        color: COLORS.textMuted,
                        fontWeight: 600,
                        marginTop: 4,
                        textTransform: 'uppercase',
                      }}
                    >
                      {lab}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ height: 6, background: COLORS.silver, borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${soldPct}%`,
                      height: '100%',
                      background: COLORS.green,
                      borderRadius: 999,
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 6 }}>{soldPct}% sold</div>
              </div>

              {(p.amenities || []).length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                  {p.amenities.map((a) => (
                    <span
                      key={a}
                      style={{
                        fontSize: 11,
                        color: COLORS.navyLight,
                        background: COLORS.offWhite,
                        border: `1px solid ${COLORS.border}`,
                        padding: '3px 8px',
                        borderRadius: 999,
                      }}
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}

              {(can('properties', 'edit') || can('properties', 'delete')) && (
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  {can('properties', 'edit') && (
                    <button type="button" onClick={() => openEdit(p)} style={btnSmall}>
                      Edit
                    </button>
                  )}
                  {can('properties', 'delete') && (
                    <button type="button" onClick={() => remove(p.id)} style={btnDangerSmall}>
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing === 'new' ? 'Add property' : 'Edit property'}>
          <form onSubmit={save} className="stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Field label="Name" full>
              <input required style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Type">
              <select style={inputStyle} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {['Apartment', 'Villa', 'Plot', 'Commercial'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <input style={inputStyle} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder={`e.g. Vesu, ${CITIES[0]}`} />
            </Field>
            <Field label="Price display">
              <input style={inputStyle} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="₹65L – ₹1.2Cr" />
            </Field>
            <Field label="Units">
              <input type="number" style={inputStyle} value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })} />
            </Field>
            <Field label="Available">
              <input type="number" style={inputStyle} value={form.availableUnits} onChange={(e) => setForm({ ...form, availableUnits: e.target.value })} />
            </Field>
            <Field label="Possession">
              <input style={inputStyle} value={form.possession} onChange={(e) => setForm({ ...form, possession: e.target.value })} />
            </Field>
            <Field label="Area">
              <input style={inputStyle} value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </Field>
            <Field label="Agent">
              <input style={inputStyle} value={form.agent || ''} onChange={(e) => setForm({ ...form, agent: e.target.value })} />
            </Field>
            <Field label="RERA">
              <input style={inputStyle} value={form.rera || ''} onChange={(e) => setForm({ ...form, rera: e.target.value })} />
            </Field>
            <Field label="Amenities (comma-separated)" full>
              <input style={inputStyle} value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} />
            </Field>
            <Field label="Description" full>
              <textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
              <button type="button" onClick={() => setEditing(null)} style={btnGhost}>Cancel</button>
              <button type="submit" style={btnGold}>Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.45)', zIndex: 100, display: 'grid', placeItems: 'center', padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(560px,100%)', background: COLORS.white, borderRadius: 14, padding: 22, maxHeight: '90vh', overflow: 'auto' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 18, color: COLORS.navy }}>{title}</h2>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children, full }) {
  return (
    <div style={{ gridColumn: full ? '1 / -1' : undefined }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}
