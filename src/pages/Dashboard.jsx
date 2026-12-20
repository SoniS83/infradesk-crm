import TopBar from '../components/TopBar'
import LoadingSpinner from '../components/LoadingSpinner'
import { useCRM } from '../contexts/CRMContext'
import { COLORS, stageColor, stageBg, priorityColor, priorityBg } from '../utils/constants'
import { formatDate, formatDateTime } from '../utils/helpers'

export default function Dashboard() {
  const { leads, notices, properties, tickets, loading } = useCRM()

  if (loading && !leads.length) return <LoadingSpinner />

  const total = leads.length
  const won = leads.filter((l) => l.stage === 'Won').length
  const hot = leads.filter((l) => l.priority === 'Hot').length
  const pipeline = leads.filter((l) => !['Won', 'Lost'].includes(l.stage)).length
  const recent = [...leads]
    .sort((a, b) => new Date(b.lastActivity || b.date) - new Date(a.lastActivity || a.date))
    .slice(0, 6)
  const openTickets = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length

  const kpis = [
    { label: 'Total leads', value: total, color: COLORS.navy },
    { label: 'Open pipeline', value: pipeline, color: COLORS.blue },
    { label: 'Won deals', value: won, color: COLORS.green },
    { label: 'Hot leads', value: hot, color: COLORS.red },
    { label: 'Properties', value: properties.length, color: COLORS.gold },
    { label: 'Open tickets', value: openTickets, color: COLORS.orange },
  ]

  return (
    <div>
      <TopBar title="Dashboard" subtitle="Overview of your real-estate pipeline" />
      <div className="page-content">
        {notices.length > 0 && (
          <div className="notice-rail">
            {[...notices]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 5)
              .map((n) => (
                <div
                  key={n.id}
                  className="notice-card"
                  style={{
                    background: COLORS.navy,
                    color: COLORS.white,
                    borderRadius: 10,
                    padding: '12px 14px',
                    borderLeft: `4px solid ${COLORS.gold}`,
                  }}
                >
                  <div style={{ fontSize: 11, color: COLORS.goldLight, marginBottom: 4 }}>Community notice</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{n.title}</div>
                  <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4, lineHeight: 1.4 }}>{n.message}</div>
                </div>
              ))}
          </div>
        )}

        <div className="kpi-grid">
          {kpis.map((k) => (
            <div
              key={k.label}
              style={{
                background: COLORS.white,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: '16px 18px',
              }}
            >
              <div style={{ fontSize: 12, color: COLORS.textMuted }}>{k.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: k.color, marginTop: 4 }}>{k.value}</div>
            </div>
          ))}
        </div>

        <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: `1px solid ${COLORS.border}`, fontWeight: 650, color: COLORS.navy }}>
            Recent leads
          </div>
          <div className="table-scroll">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 520 }}>
            <thead>
              <tr style={{ background: COLORS.navy, textAlign: 'left' }}>
                {[
                  { h: 'Name', c: '' },
                  { h: 'Stage', c: '' },
                  { h: 'Priority', c: '' },
                  { h: 'Assigned', c: 'col-hide-sm' },
                  { h: 'Activity', c: 'col-hide-sm' },
                ].map(({ h, c }) => (
                  <th
                    key={h}
                    className={c}
                    style={{
                      padding: '10px 14px',
                      fontWeight: 650,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: COLORS.goldLight,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((l) => (
                <tr key={l.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: COLORS.navy }}>{l.name}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={pill(stageColor(l.stage), stageBg(l.stage))}>{l.stage}</span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={pill(priorityColor(l.priority), priorityBg(l.priority))}>{l.priority}</span>
                  </td>
                  <td className="col-hide-sm" style={{ padding: '12px 14px' }}>{l.assigned || 'Unassigned'}</td>
                  <td className="col-hide-sm" style={{ padding: '12px 14px', color: COLORS.textMuted }}>{formatDateTime(l.lastActivity) || formatDate(l.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function pill(color, bg) {
  return {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 650,
    color,
    background: bg,
    padding: '3px 9px',
    borderRadius: 999,
  }
}
