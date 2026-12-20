import { useState } from 'react'
import { COLORS, SOURCES, PRIORITIES, STAGES, CITIES, btnGold, btnGhost, inputStyle } from '../utils/constants'
import { parseBudgetNum } from '../utils/helpers'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'

const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: COLORS.textMuted,
  marginBottom: 5,
}

export default function AddLeadModal({ open, onClose, onCreated }) {
  const { properties, users, addLead } = useCRM()
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    phone: '+91 ',
    email: '',
    source: SOURCES[0],
    stage: 'New Lead',
    property: '',
    propertyId: '',
    propertyName: '',
    budget: '',
    city: CITIES[0],
    priority: 'Warm',
    assignedId: '',
    notes: '',
    followUp: '',
  })

  if (!open) return null

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const onPropertyChange = (id) => {
    const p = properties.find((x) => String(x.id) === String(id))
    setForm((f) => ({
      ...f,
      propertyId: id,
      propertyName: p?.name || '',
      property: f.property || (p ? `${p.type}` : ''),
    }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const assignee = users.find((u) => String(u.id) === String(form.assignedId))
      const payload = {
        ...form,
        budgetNum: parseBudgetNum(form.budget),
        assigned: assignee ? `${assignee.firstName || ''} ${assignee.lastName || ''}`.trim() || assignee.name : '',
        assignedId: form.assignedId || String(user.id),
        date: new Date().toISOString().slice(0, 10),
        calls: 0,
        emails: 0,
        status: 'active',
        lastActivity: new Date().toISOString(),
        createdBy: String(user.id),
        siteVisitDone: false,
      }
      if (!payload.assignedId) payload.assignedId = String(user.id)
      if (!payload.assigned) payload.assigned = user.name || `${user.firstName} ${user.lastName}`
      const item = await addLead(payload)
      onCreated?.(item)
      onClose()
      setForm({
        name: '',
        phone: '+91 ',
        email: '',
        source: SOURCES[0],
        stage: 'New Lead',
        property: '',
        propertyId: '',
        propertyName: '',
        budget: '',
        city: CITIES[0],
        priority: 'Warm',
        assignedId: '',
        notes: '',
        followUp: '',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10,22,40,0.45)',
        zIndex: 100,
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        style={{
          width: 'min(560px, 100%)',
          maxHeight: '90vh',
          overflow: 'auto',
          background: COLORS.white,
          borderRadius: 14,
          padding: 24,
          boxShadow: '0 24px 60px rgba(10,22,40,0.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: 20, color: COLORS.navy, fontWeight: 700 }}>Add Lead</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 20, color: COLORS.textMuted }}>
            ×
          </button>
        </div>

        <div className="stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Name *</label>
            <input required style={inputStyle} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input style={inputStyle} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" style={inputStyle} value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Source</label>
            <select style={inputStyle} value={form.source} onChange={(e) => set('source', e.target.value)}>
              {SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Stage</label>
            <select style={inputStyle} value={form.stage} onChange={(e) => set('stage', e.target.value)}>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Property project</label>
            <select style={inputStyle} value={form.propertyId} onChange={(e) => onPropertyChange(e.target.value)}>
              <option value="">— None —</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Unit / detail</label>
            <input style={inputStyle} value={form.property} onChange={(e) => set('property', e.target.value)} placeholder="e.g. 3BHK Apartment" />
          </div>
          <div>
            <label style={labelStyle}>Budget (₹)</label>
            <input style={inputStyle} value={form.budget} onChange={(e) => set('budget', e.target.value)} placeholder="₹85L" />
          </div>
          <div>
            <label style={labelStyle}>City</label>
            <select style={inputStyle} value={form.city} onChange={(e) => set('city', e.target.value)}>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Priority</label>
            <select style={inputStyle} value={form.priority} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Assigned to</label>
            <select style={inputStyle} value={form.assignedId} onChange={(e) => set('assignedId', e.target.value)}>
              <option value="">Me</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || `${u.firstName} ${u.lastName}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Follow-up</label>
            <input type="date" style={inputStyle} value={form.followUp} onChange={(e) => set('followUp', e.target.value)} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Notes</label>
            <textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <button type="button" onClick={onClose} style={btnGhost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} style={btnGold}>
            {saving ? 'Saving…' : 'Add Lead'}
          </button>
        </div>
      </form>
    </div>
  )
}
