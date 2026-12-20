import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import AddLeadModal from '../components/AddLeadModal'
import LeadDetailPanel from '../components/LeadDetailPanel'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import {
  COLORS,
  SOURCES,
  PRIORITIES,
  STAGES,
  stageColor,
  stageBg,
  priorityColor,
  priorityBg,
  btnGold,
} from '../utils/constants'
import { formatDate, sameId } from '../utils/helpers'

export default function Leads() {
  const { leads, properties } = useCRM()
  const { can } = useAuth()
  const { success } = useNotify()
  const [search, setSearch] = useState('')
  const [source, setSource] = useState('')
  const [stage, setStage] = useState('')
  const [priority, setPriority] = useState('')
  const [propertyId, setPropertyId] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((l) => {
      if (source && l.source !== source) return false
      if (stage && l.stage !== stage) return false
      if (priority && l.priority !== priority) return false
      if (propertyId && !sameId(l.propertyId, propertyId)) return false
      if (!q) return true
      return [l.name, l.phone, l.email, l.city, l.assigned, l.propertyName, l.property]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [leads, search, source, stage, priority, propertyId])

  const selectStyle = {
    padding: '9px 11px',
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    fontSize: 13,
    background: COLORS.offWhite,
    fontFamily: 'inherit',
    color: COLORS.text,
  }

  return (
    <div>
      <TopBar
        title="Leads"
        subtitle="Manage and track every inquiry"
        actions={
          can('leads', 'create') ? (
            <button type="button" onClick={() => setShowAdd(true)} style={btnGold}>
              + Add Lead
            </button>
          ) : null
        }
      />
      <div className="page-content">
        <div className="toolbar-stack">
          <input
            placeholder="Search leads…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...selectStyle, flex: '2 1 220px', background: COLORS.offWhite }}
          />
          <select style={selectStyle} value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">All sources</option>
            {SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select style={selectStyle} value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">All stages</option>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select style={selectStyle} value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select style={selectStyle} value={propertyId} onChange={(e) => setPropertyId(e.target.value)}>
            <option value="">All properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="table-scroll" style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 720 }}>
            <thead>
              <tr style={{ background: COLORS.navy, textAlign: 'left' }}>
                {['Name', 'Phone', 'Source', 'Stage', 'Priority', 'Property', 'Assigned', 'Follow-up'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '12px 14px',
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: COLORS.goldLight,
                      fontWeight: 650,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => setSelected(l)}
                  style={{ borderTop: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = COLORS.offWhite
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <td style={{ padding: '12px 14px', fontWeight: 650, color: COLORS.navy }}>{l.name}</td>
                  <td style={{ padding: '12px 14px' }}>{l.phone}</td>
                  <td style={{ padding: '12px 14px' }}>{l.source}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <Pill color={stageColor(l.stage)} bg={stageBg(l.stage)}>{l.stage}</Pill>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <Pill color={priorityColor(l.priority)} bg={priorityBg(l.priority)}>{l.priority}</Pill>
                  </td>
                  <td style={{ padding: '12px 14px' }}>{l.propertyName || l.property || '—'}</td>
                  <td style={{ padding: '12px 14px', color: l.assigned ? undefined : COLORS.orange, fontWeight: l.assigned ? undefined : 600 }}>{l.assigned || 'Unassigned'}</td>
                  <td style={{ padding: '12px 14px', color: COLORS.textMuted }}>{formatDate(l.followUp)}</td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={8} style={{ padding: 32, textAlign: 'center', color: COLORS.textMuted }}>
                    No leads match your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddLeadModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onCreated={() => success('Lead created')}
      />
      {selected && (
        <LeadDetailPanel
          lead={leads.find((l) => sameId(l.id, selected.id)) || selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function Pill({ children, color, bg }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: 11,
        fontWeight: 650,
        color,
        background: bg,
        padding: '3px 9px',
        borderRadius: 999,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}
