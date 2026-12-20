import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, STAGES, priorityColor, priorityBg, btnGold, btnGhost, inputStyle, cardStyle } from '../utils/constants'
import { formatDateTime } from '../utils/helpers'

const emptyForm = {
  duration: 5,
  outcome: 'Interested',
  nextFollowUp: '',
  notes: '',
  stageUpdated: false,
  newStage: 'Contacted',
}

export default function CallCenter() {
  const { leads, callLogs, addCallLog, updateLead } = useCRM()
  const { user, can } = useAuth()
  const { success, error } = useNotify()
  const [modalLead, setModalLead] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const queue = useMemo(
    () =>
      leads
        .filter((l) => !['Won', 'Lost'].includes(l.stage))
        .sort((a, b) => new Date(a.followUp || a.date) - new Date(b.followUp || b.date)),
    [leads],
  )

  const recentLogs = useMemo(
    () => [...callLogs].sort((a, b) => new Date(b.callDate) - new Date(a.callDate)).slice(0, 12),
    [callLogs],
  )

  const openLog = (lead) => {
    setForm(emptyForm)
    setModalLead(lead)
  }

  const logCall = async () => {
    if (!modalLead || (!can('calls', 'create') && !can('calls', 'edit'))) return
    try {
      await addCallLog({
        leadId: String(modalLead.id),
        leadName: modalLead.name,
        calledBy: user.name || `${user.firstName} ${user.lastName}`,
        calledById: String(user.id),
        duration: Number(form.duration) || 0,
        outcome: form.outcome,
        nextFollowUp: form.nextFollowUp,
        notes: form.notes,
        stageUpdated: form.stageUpdated,
        newStage: form.newStage,
        callDate: new Date().toISOString(),
      })
      const patch = {
        calls: (modalLead.calls || 0) + 1,
        lastActivity: new Date().toISOString(),
      }
      if (form.nextFollowUp) patch.followUp = form.nextFollowUp
      if (form.stageUpdated) patch.stage = form.newStage
      await updateLead(modalLead.id, patch)
      success('Call logged')
      setModalLead(null)
      setForm(emptyForm)
    } catch (e) {
      error(e.message)
    }
  }

  const canLog = can('calls', 'edit') || can('calls', 'create')

  return (
    <div>
      <TopBar title="Call Center" subtitle="Log calls and follow-ups" />
      <div className="page-content">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
            gap: 14,
          }}
        >
          {queue.map((l) => (
            <div key={l.id} style={{ ...cardStyle, padding: 18, display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.navy }}>{l.name}</div>
              <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>{l.phone}</div>
              <div style={{ marginTop: 12, marginBottom: 14 }}>
                <PriorityPill priority={l.priority} />
              </div>
              {canLog ? (
                <button type="button" onClick={() => openLog(l)} style={{ ...btnGold, width: '100%', marginTop: 'auto' }}>
                  Log Call
                </button>
              ) : (
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 'auto' }}>{l.stage}</div>
              )}
            </div>
          ))}
        </div>
        {!queue.length && (
          <div style={{ ...cardStyle, padding: 40, textAlign: 'center', color: COLORS.textMuted }}>
            No leads in call queue
          </div>
        )}

        <div style={{ ...cardStyle, marginTop: 22, padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '14px 18px',
              fontWeight: 650,
              borderBottom: `1px solid ${COLORS.border}`,
              color: COLORS.navy,
              background: COLORS.navy,
            }}
          >
            <span style={{ color: COLORS.goldLight, letterSpacing: '0.06em', fontSize: 12, textTransform: 'uppercase' }}>
              Recent call activity
            </span>
          </div>
          <div>
            {recentLogs.map((c) => (
              <div key={c.id} style={{ padding: '12px 18px', borderBottom: `1px solid ${COLORS.border}`, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <strong style={{ color: COLORS.navy }}>{c.leadName}</strong>
                  <span style={{ color: COLORS.textMuted, fontSize: 12 }}>{formatDateTime(c.callDate)}</span>
                </div>
                <div style={{ color: COLORS.textMuted, marginTop: 4 }}>
                  {c.calledBy} · {c.duration}m · {c.outcome}
                  {c.notes ? ` — ${c.notes}` : ''}
                </div>
              </div>
            ))}
            {!recentLogs.length && <div style={{ padding: 24, color: COLORS.textMuted }}>No call logs yet</div>}
          </div>
        </div>
      </div>

      {modalLead && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10,22,40,0.5)',
            zIndex: 100,
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
          onClick={() => setModalLead(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(440px, 100%)',
              background: COLORS.white,
              borderRadius: 14,
              padding: 24,
              boxShadow: '0 24px 60px rgba(10,22,40,0.3)',
            }}
          >
            <h2 style={{ margin: '0 0 18px', fontSize: 18, color: COLORS.navy, fontWeight: 700 }}>
              Log call — {modalLead.name}
            </h2>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label="Duration (min)">
                <input type="number" style={inputStyle} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </Field>
              <Field label="Outcome">
                <select style={inputStyle} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })}>
                  {['Interested', 'Not Interested', 'Callback', 'No Answer', 'Wrong Number', 'Busy'].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Notes">
                <textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </Field>
              <Field label="Next follow-up">
                <input type="date" style={inputStyle} value={form.nextFollowUp} onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })} />
              </Field>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: COLORS.text }}>
                <input type="checkbox" checked={form.stageUpdated} onChange={(e) => setForm({ ...form, stageUpdated: e.target.checked })} />
                Update pipeline stage
              </label>
              {form.stageUpdated && (
                <select style={inputStyle} value={form.newStage} onChange={(e) => setForm({ ...form, newStage: e.target.value })}>
                  {STAGES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" onClick={() => setModalLead(null)} style={btnGhost}>
                  Cancel
                </button>
                <button type="button" onClick={logCall} style={btnGold}>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PriorityPill({ priority }) {
  const color = priorityColor(priority)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 12,
        fontWeight: 650,
        color,
        background: priorityBg(priority),
        padding: '4px 10px',
        borderRadius: 999,
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
      {priority || 'Warm'}
    </span>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}
