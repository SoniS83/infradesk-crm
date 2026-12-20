import { useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, STAGES, stageColor, priorityColor, priorityBg } from '../utils/constants'

export default function Pipeline() {
  const { leads, updateLead } = useCRM()
  const { can } = useAuth()
  const { success, error } = useNotify()
  const [dragging, setDragging] = useState(null)

  const move = async (leadId, stage) => {
    if (!can('pipeline', 'edit')) return
    try {
      await updateLead(leadId, { stage, lastActivity: new Date().toISOString() })
      success(`Moved to ${stage}`)
    } catch (e) {
      error(e.message)
    }
  }

  return (
    <div>
      <TopBar title="Pipeline" subtitle="Drag or select to change stage" />
      <div className="page-content">
        <div className="kanban-board">
          {STAGES.map((stage) => {
            const col = leads.filter((l) => l.stage === stage)
            return (
              <div
                key={stage}
                className="kanban-column"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragging) move(dragging, stage)
                  setDragging(null)
                }}
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  border: `1px solid ${COLORS.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 140px)',
                }}
              >
                <div
                  style={{
                    padding: '12px 14px',
                    borderBottom: `1px solid ${COLORS.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: COLORS.navy,
                    borderRadius: '12px 12px 0 0',
                  }}
                >
                  <span style={{ fontWeight: 650, fontSize: 12, color: COLORS.goldLight, letterSpacing: '0.04em' }}>{stage}</span>
                  <span
                    style={{
                      background: 'rgba(255,255,255,0.12)',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontWeight: 600,
                      color: COLORS.white,
                    }}
                  >
                    {col.length}
                  </span>
                </div>
                <div style={{ padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, background: COLORS.offWhite, flex: 1 }}>
                  {col.map((l) => (
                    <div
                      key={l.id}
                      draggable={can('pipeline', 'edit')}
                      onDragStart={() => setDragging(l.id)}
                      style={{
                        background: COLORS.white,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 10,
                        padding: 12,
                        cursor: can('pipeline', 'edit') ? 'grab' : 'default',
                        borderTop: `3px solid ${stageColor(stage)}`,
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.navy }}>{l.name}</div>
                      <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>{l.budget} · {l.city}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, color: priorityColor(l.priority), fontWeight: 650, background: priorityBg(l.priority), padding: '2px 8px', borderRadius: 999 }}>{l.priority}</span>
                        {can('pipeline', 'edit') && (
                          <select
                            value={l.stage}
                            onChange={(e) => move(l.id, e.target.value)}
                            style={{
                              fontSize: 11,
                              border: `1px solid ${COLORS.border}`,
                              borderRadius: 6,
                              padding: '2px 4px',
                              maxWidth: 110,
                            }}
                          >
                            {STAGES.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
