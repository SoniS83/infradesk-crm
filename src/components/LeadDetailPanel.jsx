import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { COLORS, SOURCES, PRIORITIES, STAGES, CITIES, stageColor, priorityColor, btnGold, btnGhost, btnDangerSmall } from '../utils/constants'
import { formatDate, parseBudgetNum, sameId } from '../utils/helpers'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'

const fieldStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 13,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
}

export default function LeadDetailPanel({ lead, onClose }) {
  const { properties, users, updateLead, deleteLead } = useCRM()
  const { can } = useAuth()
  const { success, error } = useNotify()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(lead)

  useEffect(() => {
    setForm(lead)
    setEditing(false)
  }, [lead])

  if (!lead) return null

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    try {
      const assignee = users.find((u) => sameId(u.id, form.assignedId))
      const prop = properties.find((p) => sameId(p.id, form.propertyId))
      await updateLead(lead.id, {
        ...form,
        budgetNum: parseBudgetNum(form.budget),
        assigned: assignee
          ? `${assignee.firstName || ''} ${assignee.lastName || ''}`.trim() || assignee.name
          : form.assigned,
        propertyName: prop?.name || form.propertyName || '',
        lastActivity: new Date().toISOString(),
      })
      success('Lead updated')
      setEditing(false)
    } catch (e) {
      error(e.message)
    }
  }

  const remove = async () => {
    if (!window.confirm('Delete this lead?')) return
    try {
      await deleteLead(lead.id)
      success('Lead deleted')
      onClose()
    } catch (e) {
      error(e.message)
    }
  }

  return (
    <div
      className="lead-drawer"
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        width: 400,
        maxWidth: '100vw',
        height: '100vh',
        background: COLORS.white,
        borderLeft: `1px solid ${COLORS.border}`,
        boxShadow: '-12px 0 40px rgba(10,22,40,0.12)',
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: 18, borderBottom: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 650, color: COLORS.navy }}>{lead.name}</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{lead.phone}</div>
        </div>
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 22, cursor: 'pointer', color: COLORS.textMuted }}>
          ×
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 18 }}>
        {!editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Row label="Stage">
              <span style={{ color: stageColor(lead.stage), fontWeight: 600 }}>{lead.stage}</span>
            </Row>
            <Row label="Priority">
              <span style={{ color: priorityColor(lead.priority), fontWeight: 600 }}>{lead.priority}</span>
            </Row>
            <Row label="Source">{lead.source}</Row>
            <Row label="Budget">{lead.budget}</Row>
            <Row label="City">{lead.city}</Row>
            <Row label="Assigned">{lead.assigned || 'Unassigned'}</Row>
            {lead.campaign ? <Row label="Campaign">{lead.campaign}</Row> : null}
            <Row label="Property">
              {lead.propertyId ? (
                <Link to="/properties" style={{ color: COLORS.blue, textDecoration: 'none' }}>
                  {lead.propertyName || 'Linked property'}
                  {lead.property ? ` · ${lead.property}` : ''}
                </Link>
              ) : (
                lead.property || '—'
              )}
            </Row>
            <Row label="Follow-up">{formatDate(lead.followUp)}</Row>
            <Row label="Notes">{lead.notes || '—'}</Row>
            <Row label="Calls / Emails">
              {lead.calls || 0} / {lead.emails || 0}
            </Row>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input style={fieldStyle} value={form.name || ''} onChange={(e) => set('name', e.target.value)} />
            <input style={fieldStyle} value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} />
            <input style={fieldStyle} value={form.email || ''} onChange={(e) => set('email', e.target.value)} />
            <select style={fieldStyle} value={form.stage || ''} onChange={(e) => set('stage', e.target.value)}>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select style={fieldStyle} value={form.priority || ''} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select style={fieldStyle} value={form.source || ''} onChange={(e) => set('source', e.target.value)}>
              {SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select style={fieldStyle} value={form.propertyId || ''} onChange={(e) => set('propertyId', e.target.value)}>
              <option value="">— None —</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input style={fieldStyle} placeholder="Unit detail" value={form.property || ''} onChange={(e) => set('property', e.target.value)} />
            <input style={fieldStyle} value={form.budget || ''} onChange={(e) => set('budget', e.target.value)} />
            <select style={fieldStyle} value={form.city || ''} onChange={(e) => set('city', e.target.value)}>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select style={fieldStyle} value={form.assignedId || ''} onChange={(e) => set('assignedId', e.target.value)}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || `${u.firstName} ${u.lastName}`}
                </option>
              ))}
            </select>
            <input type="date" style={fieldStyle} value={form.followUp || ''} onChange={(e) => set('followUp', e.target.value)} />
            <textarea rows={3} style={{ ...fieldStyle, resize: 'vertical' }} value={form.notes || ''} onChange={(e) => set('notes', e.target.value)} />
          </div>
        )}
      </div>

      <div style={{ padding: 16, borderTop: `1px solid ${COLORS.border}`, display: 'flex', gap: 8 }}>
        {!editing ? (
          <>
            {can('leads', 'edit') && (
              <button type="button" onClick={() => setEditing(true)} style={{ ...btnGold, flex: 1 }}>
                Edit
              </button>
            )}
            {can('leads', 'delete') && (
              <button type="button" onClick={remove} style={{ ...btnDangerSmall, padding: '10px 12px', fontSize: 13 }}>
                Delete
              </button>
            )}
          </>
        ) : (
          <>
            <button type="button" onClick={save} style={{ ...btnGold, flex: 1 }}>
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(lead)
                setEditing(false)
              }}
              style={{ ...btnGhost, flex: 1 }}
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</div>
      <div style={{ fontSize: 14, color: COLORS.text, marginTop: 3 }}>{children}</div>
    </div>
  )
}
