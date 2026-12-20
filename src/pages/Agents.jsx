import { useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, CITIES, btnGold, btnGhost, btnSmall, btnDangerSmall, inputStyle, cardStyle } from '../utils/constants'
import { initials } from '../utils/helpers'

const empty = {
  name: '',
  email: '',
  phone: '+91 ',
  city: CITIES[0],
  role: 'Sales Agent',
  department: 'Sales',
  status: 'Active',
  target: '₹0',
  targetNum: 0,
  totalLeads: 0,
  closedDeals: 0,
  revenue: '₹0',
  revenueNum: 0,
}

export default function Agents() {
  const { agents, addAgent, updateAgent, deleteAgent } = useCRM()
  const { can, isAdmin } = useAuth()
  const { success, error } = useNotify()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)

  const canManage = isAdmin || can('agents', 'edit')

  const openNew = () => {
    setForm({ ...empty, joinDate: new Date().toISOString().slice(0, 10), avatar: '' })
    setEditing('new')
  }

  const openEdit = (a) => {
    setForm({ ...a })
    setEditing(a.id)
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        ...form,
        avatar: form.avatar || initials(form.name),
        targetNum: Number(form.targetNum) || 0,
        revenueNum: Number(form.revenueNum) || 0,
        totalLeads: Number(form.totalLeads) || 0,
        closedDeals: Number(form.closedDeals) || 0,
      }
      if (editing === 'new') {
        await addAgent(payload)
        success('Agent added')
      } else {
        await updateAgent(editing, payload)
        success('Agent updated')
      }
      setEditing(null)
    } catch (err) {
      error(err.message)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Remove this agent?')) return
    try {
      await deleteAgent(id)
      success('Agent removed')
    } catch (err) {
      error(err.message)
    }
  }

  return (
    <div>
      <TopBar
        title="Agents"
        subtitle="Team performance"
        actions={
          canManage ? (
            <button type="button" onClick={openNew} style={btnGold}>
              + Add agent
            </button>
          ) : null
        }
      />
      <div className="responsive-grid-3">
        {agents.map((a) => {
          const leads = Number(a.totalLeads) || 0
          const closed = Number(a.closedDeals) || 0
          const conv = leads ? Math.round((closed / leads) * 100) : 0
          const rating = a.rating ?? 4.9
          return (
            <div key={a.id} style={{ ...cardStyle, textAlign: 'center', padding: 22 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: COLORS.navy,
                  color: COLORS.gold,
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: 18,
                  margin: '0 auto',
                  border: `2px solid transparent`,
                }}
              >
                {a.avatar || initials(a.name)}
              </div>
              <div style={{ fontWeight: 700, color: COLORS.navy, fontSize: 16, marginTop: 12 }}>{a.name}</div>
              <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 600, marginTop: 4 }}>
                ⭐ {Number(rating).toFixed(1)} Rating
              </div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>{a.phone}</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 16 }}>
                <StatBox label="LEADS" value={leads} />
                <StatBox label="CLOSED" value={closed} />
                <StatBox label="REVENUE" value={a.revenue} />
              </div>

              <div style={{ marginTop: 16, textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: COLORS.textMuted }}>Conversion Rate</span>
                  <span style={{ fontWeight: 650, color: COLORS.navy }}>{conv}%</span>
                </div>
                <div style={{ height: 5, background: COLORS.offWhite, borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(conv, 100)}%`,
                      height: '100%',
                      background: COLORS.gold,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>

              {canManage && (
                <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'center' }}>
                  <button type="button" onClick={() => openEdit(a)} style={btnSmall}>Edit</button>
                  {isAdmin && (
                    <button type="button" onClick={() => remove(a.id)} style={btnDangerSmall}>Remove</button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.45)', zIndex: 100, display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} style={{ width: 'min(480px,100%)', background: COLORS.white, borderRadius: 14, padding: 22, display: 'grid', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: COLORS.navy }}>{editing === 'new' ? 'Add agent' : 'Edit agent'}</h2>
            {['name', 'email', 'phone', 'role', 'department', 'target', 'revenue'].map((k) => (
              <div key={k}>
                <label style={label}>{k}</label>
                <input style={inputStyle} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
            <div>
              <label style={label}>City</label>
              <select style={inputStyle} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setEditing(null)} style={btnGhost}>Cancel</button>
              <button type="submit" style={btnGold}>Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function StatBox({ label, value }) {
  return (
    <div style={{ background: COLORS.offWhite, borderRadius: 10, padding: '12px 6px' }}>
      <div style={{ fontWeight: 800, color: COLORS.navy, fontSize: 20, lineHeight: 1.1, wordBreak: 'break-word' }}>
        {value}
      </div>
      <div
        style={{
          color: COLORS.textMuted,
          fontSize: 10,
          letterSpacing: '0.05em',
          fontWeight: 650,
          marginTop: 4,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
    </div>
  )
}

const label = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4, textTransform: 'capitalize' }
