import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { COLORS, STAGES, SOURCES, stageColor } from '../utils/constants'
import { SOURCE_COLORS } from '../utils/adPlatforms'

export default function Reports() {
  const { leads, campaigns } = useCRM()

  const byStage = STAGES.map((s) => ({ stage: s, count: leads.filter((l) => l.stage === s).length }))
  const maxStage = Math.max(...byStage.map((x) => x.count), 1)
  const sourceNames = [...new Set([...SOURCES, ...leads.map((l) => l.source).filter(Boolean)])]
  const bySource = sourceNames
    .map((s) => ({ source: s, count: leads.filter((l) => l.source === s).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
  const maxSource = Math.max(...bySource.map((x) => x.count), 1)
  const won = leads.filter((l) => l.stage === 'Won')
  const wonValue = won.reduce((sum, l) => sum + (Number(l.budgetNum) || 0), 0)
  const conv = leads.length ? Math.round((won.length / leads.length) * 100) : 0

  return (
    <div>
      <TopBar title="Reports" subtitle="Pipeline and channel performance" />
      <div className="page-content">
        <div className="kpi-grid">
          <Kpi label="Total leads" value={leads.length} />
          <Kpi label="Won" value={won.length} />
          <Kpi label="Conversion" value={`${conv}%`} />
          <Kpi label="Won value" value={`₹${(wonValue / 10000000).toFixed(2)}Cr`} />
        </div>

        <div className="stack-md" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16 }}>
          <Panel title="Leads by stage">
            {byStage.map((row) => (
              <Bar key={row.stage} label={row.stage} value={row.count} max={maxStage} color={stageColor(row.stage)} />
            ))}
          </Panel>
          <Panel title="Leads by source">
            {bySource.map((row) => (
              <Bar key={row.source} label={row.source} value={row.count} max={maxSource} color={SOURCE_COLORS[row.source] || COLORS.gold} />
            ))}
            {!bySource.length && <div style={{ color: COLORS.textMuted, fontSize: 13 }}>No data</div>}
          </Panel>
          <Panel title="Campaigns" wide>
            <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 560 }}>
              <thead>
                <tr style={{ textAlign: 'left', background: COLORS.navy }}>
                  {['Name', 'Source', 'Budget', 'Spent', 'Leads', 'Converted', 'Status'].map((h) => (
                    <th key={h} style={{ padding: '10px 8px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: COLORS.goldLight, fontWeight: 650 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                    <td style={{ padding: '10px 6px', fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: '10px 6px' }}>{c.source}</td>
                    <td style={{ padding: '10px 6px' }}>₹{Number(c.budget).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '10px 6px' }}>₹{Number(c.spent).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '10px 6px' }}>{c.leads}</td>
                    <td style={{ padding: '10px 6px' }}>{c.converted}</td>
                    <td style={{ padding: '10px 6px', color: COLORS.green }}>{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </Panel>
        </div>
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

function Panel({ title, children, wide }) {
  return (
    <div style={{ gridColumn: wide ? '1 / -1' : undefined, minWidth: 0, background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18 }}>
      <div style={{ fontWeight: 650, color: COLORS.navy, marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  )
}

function Bar({ label, value, max, color }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: COLORS.text }}>{label}</span>
        <span style={{ color: COLORS.textMuted, fontWeight: 600 }}>{value}</span>
      </div>
      <div style={{ height: 8, background: COLORS.offWhite, borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${(value / max) * 100}%`, height: '100%', background: color, borderRadius: 999, transition: 'width .4s' }} />
      </div>
    </div>
  )
}
