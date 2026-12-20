import { useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useAuth } from '../contexts/AuthContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, btnGold, btnGhost, inputStyle } from '../utils/constants'
import { formatDateTime, sameId } from '../utils/helpers'

export default function Support() {
  const {
    tickets, leads, notices, helpRequests,
    addTicket, updateTicket, addNotice, addHelpRequest, updateHelpRequest,
  } = useCRM()
  const { user, isAdmin, can } = useAuth()
  const { success, error } = useNotify()
  const [tab, setTab] = useState('tickets')
  const [ticketForm, setTicketForm] = useState({ leadId: '', issue: '', priority: 'Medium', category: 'General' })
  const [noticeForm, setNoticeForm] = useState({ title: '', message: '' })
  const [helpForm, setHelpForm] = useState({ subject: '', message: '' })
  const [replyDraft, setReplyDraft] = useState({})

  const createTicket = async (e) => {
    e.preventDefault()
    try {
      const lead = leads.find((l) => sameId(l.id, ticketForm.leadId))
      await addTicket({
        ticketId: `TKT-${String(tickets.length + 1).padStart(3, '0')}`,
        leadName: lead?.name || '',
        leadId: ticketForm.leadId,
        issue: ticketForm.issue,
        priority: ticketForm.priority,
        status: 'Open',
        date: new Date().toISOString().slice(0, 10),
        assignedTo: user.name,
        assignedId: user.id,
        category: ticketForm.category,
        notes: '',
        createdBy: user.id,
      })
      success('Ticket created')
      setTicketForm({ leadId: '', issue: '', priority: 'Medium', category: 'General' })
    } catch (err) {
      error(err.message)
    }
  }

  const postNotice = async (e) => {
    e.preventDefault()
    try {
      await addNotice({
        title: noticeForm.title,
        message: noticeForm.message,
        createdBy: user.name || `${user.firstName} ${user.lastName}`,
        createdAt: new Date().toISOString(),
      })
      success('Notice posted')
      setNoticeForm({ title: '', message: '' })
    } catch (err) {
      error(err.message)
    }
  }

  const sendHelp = async (e) => {
    e.preventDefault()
    try {
      await addHelpRequest({
        userId: String(user.id),
        userName: user.name || `${user.firstName} ${user.lastName}`,
        subject: helpForm.subject,
        message: helpForm.message,
        status: 'Open',
        adminReply: '',
        createdAt: new Date().toISOString(),
      })
      success('Help request sent')
      setHelpForm({ subject: '', message: '' })
    } catch (err) {
      error(err.message)
    }
  }

  const replyHelp = async (id) => {
    try {
      await updateHelpRequest(id, {
        adminReply: replyDraft[id] || '',
        status: 'Closed',
      })
      success('Reply sent')
    } catch (err) {
      error(err.message)
    }
  }

  const tabs = [
    { id: 'tickets', label: 'Lead tickets' },
    { id: 'notices', label: 'Community notices' },
    { id: 'help', label: 'Help to admin' },
  ]

  return (
    <div>
      <TopBar title="Support" subtitle="Tickets, notices, and admin help" />
      <div className="page-content">
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${tab === t.id ? COLORS.gold : COLORS.border}`,
                background: tab === t.id ? COLORS.gold : COLORS.white,
                color: tab === t.id ? COLORS.navy : COLORS.text,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'tickets' && (
          <div className="stack-md" style={{ display: 'grid', gridTemplateColumns: can('support', 'edit') ? '1fr 320px' : '1fr', gap: 16 }}>
            <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
              {tickets.map((t) => (
                <div key={t.id} style={{ padding: 14, borderBottom: `1px solid ${COLORS.border}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: COLORS.navy }}>{t.ticketId}</strong>
                    <span style={{ fontSize: 12, color: t.status === 'Resolved' ? COLORS.green : COLORS.orange }}>{t.status}</span>
                  </div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>{t.issue}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>
                    {t.leadName} · {t.priority} · {t.category}
                  </div>
                  {can('support', 'edit') && t.status !== 'Resolved' && (
                    <button
                      type="button"
                      style={{ ...btnGhost, marginTop: 8 }}
                      onClick={() => updateTicket(t.id, { status: 'Resolved', resolvedAt: new Date().toISOString() }).then(() => success('Ticket resolved'))}
                    >
                      Mark resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
            {can('support', 'edit') && (
              <form onSubmit={createTicket} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, height: 'fit-content' }}>
                <div style={{ fontWeight: 650, marginBottom: 12, color: COLORS.navy }}>New ticket</div>
                <label style={label}>Lead</label>
                <select required style={inputStyle} value={ticketForm.leadId} onChange={(e) => setTicketForm({ ...ticketForm, leadId: e.target.value })}>
                  <option value="">Select lead</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
                <label style={{ ...label, marginTop: 10 }}>Issue</label>
                <textarea required rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={ticketForm.issue} onChange={(e) => setTicketForm({ ...ticketForm, issue: e.target.value })} />
                <label style={{ ...label, marginTop: 10 }}>Priority</label>
                <select style={inputStyle} value={ticketForm.priority} onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}>
                  {['High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
                </select>
                <button type="submit" style={{ ...btnGold, marginTop: 14, width: '100%' }}>Create ticket</button>
              </form>
            )}
          </div>
        )}

        {tab === 'notices' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {isAdmin && (
              <form onSubmit={postNotice} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
                <div style={{ fontWeight: 650, marginBottom: 10, color: COLORS.navy }}>Post community notice</div>
                <input required placeholder="Title" style={inputStyle} value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} />
                <textarea required rows={3} placeholder="Message" style={{ ...inputStyle, marginTop: 8, resize: 'vertical' }} value={noticeForm.message} onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })} />
                <button type="submit" style={{ ...btnGold, marginTop: 10 }}>Post notice</button>
              </form>
            )}
            {[...notices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((n) => (
              <div key={n.id} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderLeft: `4px solid ${COLORS.gold}`, borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 650, color: COLORS.navy }}>{n.title}</div>
                <div style={{ fontSize: 13, marginTop: 6, lineHeight: 1.45 }}>{n.message}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 8 }}>{n.createdBy} · {formatDateTime(n.createdAt)}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'help' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {!isAdmin && (
              <form onSubmit={sendHelp} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
                <div style={{ fontWeight: 650, marginBottom: 10, color: COLORS.navy }}>Send help request to admin</div>
                <input required placeholder="Subject" style={inputStyle} value={helpForm.subject} onChange={(e) => setHelpForm({ ...helpForm, subject: e.target.value })} />
                <textarea required rows={3} placeholder="Message" style={{ ...inputStyle, marginTop: 8, resize: 'vertical' }} value={helpForm.message} onChange={(e) => setHelpForm({ ...helpForm, message: e.target.value })} />
                <button type="submit" style={{ ...btnGold, marginTop: 10 }}>Send</button>
              </form>
            )}
            {(isAdmin ? helpRequests : helpRequests.filter((h) => sameId(h.userId, user.id)))
              .slice()
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((h) => (
                <div key={h.id} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{h.subject}</strong>
                    <span style={{ fontSize: 12, color: h.status === 'Open' ? COLORS.orange : COLORS.green }}>{h.status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>{h.userName} · {formatDateTime(h.createdAt)}</div>
                  <div style={{ fontSize: 13, marginTop: 8 }}>{h.message}</div>
                  {h.adminReply ? (
                    <div style={{ marginTop: 10, padding: 10, background: COLORS.offWhite, borderRadius: 8, fontSize: 13 }}>
                      <strong>Admin:</strong> {h.adminReply}
                    </div>
                  ) : null}
                  {isAdmin && h.status === 'Open' && (
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <input
                        style={{ ...inputStyle, flex: 1 }}
                        placeholder="Reply…"
                        value={replyDraft[h.id] || ''}
                        onChange={(e) => setReplyDraft({ ...replyDraft, [h.id]: e.target.value })}
                      />
                      <button type="button" style={btnGold} onClick={() => replyHelp(h.id)}>Reply</button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}

const label = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4 }
