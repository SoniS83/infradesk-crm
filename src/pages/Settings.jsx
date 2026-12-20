import { useEffect, useRef, useState } from 'react'
import TopBar from '../components/TopBar'
import { useAuth } from '../contexts/AuthContext'
import { useCRM } from '../contexts/CRMContext'
import { useNotify } from '../contexts/NotificationContext'
import api from '../services/api'
import { COLORS, CITIES, btnGold, btnGhost, inputStyle } from '../utils/constants'
import { ROLE_LABELS } from '../data/roleConfig'
import { initials } from '../utils/helpers'

export default function Settings() {
  const { user, isAdmin, updateSessionUser } = useAuth()
  const { users, agents, updateUser, updateAgent } = useCRM()
  const { success, error } = useNotify()
  const [tab, setTab] = useState('me')
  const [form, setForm] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [logoFile, setLogoFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [staffId, setStaffId] = useState(null)
  const [staffForm, setStaffForm] = useState(null)
  const [staffLogoFile, setStaffLogoFile] = useState(null)
  const [agentEdit, setAgentEdit] = useState(null)
  const fileRef = useRef(null)
  const staffFileRef = useRef(null)

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        city: user.city || CITIES[0],
        profileLogo: user.profileLogo || null,
        jobTitle: user.jobTitle || '',
        salary: user.salary || '',
        department: user.department || '',
      })
      setLogoPreview(user.profileLogo || null)
      setLogoFile(null)
    }
  }, [user])

  if (!form) {
    return (
      <div>
        <TopBar title="Settings" />
        <div style={{ padding: 40, color: COLORS.textMuted }}>Loading…</div>
      </div>
    )
  }

  const onLogoPick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      error('Please choose an image file')
      return
    }
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const clearLogo = () => {
    setLogoFile(null)
    setLogoPreview(null)
    setForm((f) => ({ ...f, profileLogo: null }))
    if (fileRef.current) fileRef.current.value = ''
  }

  const saveMe = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let profileLogo = form.profileLogo
      if (logoFile) {
        const { url } = await api.uploadAvatar(logoFile, user.id)
        profileLogo = url
      } else if (logoPreview === null) {
        profileLogo = null
      }
      const name = `${form.firstName} ${form.lastName}`.trim()
      const updated = await updateUser(user.id, {
        firstName: form.firstName,
        lastName: form.lastName,
        name,
        phone: form.phone,
        city: form.city,
        profileLogo,
        avatar: initials(name),
      })
      updateSessionUser(updated)
      setLogoFile(null)
      setLogoPreview(updated.profileLogo)
      setForm((f) => ({ ...f, profileLogo: updated.profileLogo }))
      success('Settings saved')
    } catch (err) {
      error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openStaff = (u) => {
    setStaffId(u.id)
    setStaffForm({ ...u })
    setStaffLogoFile(null)
  }

  const saveStaff = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let profileLogo = staffForm.profileLogo
      if (staffLogoFile) {
        const { url } = await api.uploadAvatar(staffLogoFile, staffId)
        profileLogo = url
      }
      const name = `${staffForm.firstName} ${staffForm.lastName}`.trim()
      await updateUser(staffId, {
        ...staffForm,
        name,
        profileLogo,
        avatar: initials(name),
      })
      success('Staff updated')
      setStaffId(null)
    } catch (err) {
      error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const saveAgent = async (e) => {
    e.preventDefault()
    try {
      await updateAgent(agentEdit.id, agentEdit)
      success('Agent updated')
      setAgentEdit(null)
    } catch (err) {
      error(err.message)
    }
  }

  const tabs = [
    { id: 'me', label: 'My Settings' },
    ...(isAdmin
      ? [
          { id: 'staff', label: 'Staff & payroll' },
          { id: 'agents', label: 'Agents' },
        ]
      : []),
  ]

  return (
    <div>
      <TopBar title="Settings" subtitle="Account preferences and logo" />
      <div className="page-content" style={{ maxWidth: 820 }}>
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

        {tab === 'me' && (
          <form onSubmit={saveMe} style={panel}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
              {logoPreview ? (
                <img src={logoPreview} alt="" style={avatarImg} />
              ) : (
                <div style={avatarFallback}>{user.avatar || initials(`${form.firstName} ${form.lastName}`)}</div>
              )}
              <div style={{ minWidth: 0, maxWidth: '100%' }}>
                <div style={{ fontWeight: 650, color: COLORS.navy, marginBottom: 8 }}>Your logo</div>
                <input ref={fileRef} type="file" accept="image/*" onChange={onLogoPick} style={{ maxWidth: '100%' }} />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" style={btnGhost} onClick={clearLogo}>
                    Clear logo
                  </button>
                </div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6 }}>
                  Uploaded files are stored under /uploads/avatars/ (not as base64).
                </div>
              </div>
            </div>

            <div className="stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={label}>First name</label>
                <input required style={inputStyle} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div>
                <label style={label}>Last name</label>
                <input required style={inputStyle} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
              <div>
                <label style={label}>Phone</label>
                <input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label style={label}>City</label>
                <select style={inputStyle} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                  {CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={label}>Job title</label>
                <input style={inputStyle} value={form.jobTitle} disabled={!isAdmin} readOnly={!isAdmin} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
              </div>
              <div>
                <label style={label}>Salary</label>
                <input style={inputStyle} value={form.salary} disabled={!isAdmin} readOnly={!isAdmin} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={label}>Department</label>
                <input style={inputStyle} value={form.department} disabled={!isAdmin} readOnly={!isAdmin} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="submit" disabled={saving} style={btnGold}>
                {saving ? 'Saving…' : 'Save settings'}
              </button>
            </div>
          </form>
        )}

        {tab === 'staff' && isAdmin && (
          <div style={panel}>
            <div style={{ fontWeight: 650, color: COLORS.navy, marginBottom: 12 }}>Staff & payroll</div>
            {users.map((u) => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: `1px solid ${COLORS.border}` }}>
                {u.profileLogo ? (
                  <img src={u.profileLogo} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ ...avatarFallback, width: 36, height: 36, fontSize: 11 }}>{u.avatar || initials(u.name)}</div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                    {ROLE_LABELS[u.role]} · {u.jobTitle} · {u.salary}
                  </div>
                </div>
                <button type="button" style={btnGhost} onClick={() => openStaff(u)}>
                  Edit
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'agents' && isAdmin && (
          <div style={panel}>
            <div style={{ fontWeight: 650, color: COLORS.navy, marginBottom: 12 }}>Agents</div>
            {agents.map((a) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: `1px solid ${COLORS.border}` }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>{a.role} · Target {a.target}</div>
                </div>
                <button type="button" style={btnGhost} onClick={() => setAgentEdit({ ...a })}>
                  Edit
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {staffId && staffForm && (
        <div style={overlay} onClick={() => setStaffId(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={saveStaff} style={modal}>
            <h3 style={{ margin: '0 0 12px', color: COLORS.navy }}>Edit staff</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
              {(staffLogoFile ? URL.createObjectURL(staffLogoFile) : staffForm.profileLogo) ? (
                <img
                  src={staffLogoFile ? URL.createObjectURL(staffLogoFile) : staffForm.profileLogo}
                  alt=""
                  style={avatarImg}
                />
              ) : (
                <div style={avatarFallback}>{staffForm.avatar}</div>
              )}
              <div>
                <input
                  ref={staffFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setStaffLogoFile(e.target.files?.[0] || null)}
                />
                <button
                  type="button"
                  style={{ ...btnGhost, marginTop: 6 }}
                  onClick={() => {
                    setStaffLogoFile(null)
                    setStaffForm((f) => ({ ...f, profileLogo: null }))
                  }}
                >
                  Clear logo
                </button>
              </div>
            </div>
            <div className="stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {['firstName', 'lastName', 'email', 'phone', 'jobTitle', 'salary', 'department', 'employeeId'].map((k) => (
                <div key={k}>
                  <label style={label}>{k}</label>
                  <input style={inputStyle} value={staffForm[k] || ''} onChange={(e) => setStaffForm({ ...staffForm, [k]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={label}>Role</label>
                <select style={inputStyle} value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}>
                  {Object.entries(ROLE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={label}>Status</label>
                <select style={inputStyle} value={staffForm.status} onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value })}>
                  <option value="active">active</option>
                  <option value="inactive">inactive</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <button type="button" style={btnGhost} onClick={() => setStaffId(null)}>Cancel</button>
              <button type="submit" disabled={saving} style={btnGold}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      {agentEdit && (
        <div style={overlay} onClick={() => setAgentEdit(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={saveAgent} style={modal}>
            <h3 style={{ margin: '0 0 12px', color: COLORS.navy }}>Edit agent</h3>
            {['name', 'email', 'phone', 'role', 'department', 'target', 'revenue', 'city'].map((k) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <label style={label}>{k}</label>
                <input style={inputStyle} value={agentEdit[k] || ''} onChange={(e) => setAgentEdit({ ...agentEdit, [k]: e.target.value })} />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
              <button type="button" style={btnGhost} onClick={() => setAgentEdit(null)}>Cancel</button>
              <button type="submit" style={btnGold}>Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

const panel = { background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }
const label = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4, textTransform: 'capitalize' }
const avatarImg = { width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${COLORS.gold}` }
const avatarFallback = {
  width: 72,
  height: 72,
  borderRadius: '50%',
  background: COLORS.navy,
  color: COLORS.gold,
  display: 'grid',
  placeItems: 'center',
  fontWeight: 700,
  border: `2px solid ${COLORS.gold}`,
}
const overlay = { position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.45)', zIndex: 100, display: 'grid', placeItems: 'center', padding: 20 }
const modal = { width: 'min(520px,100%)', background: COLORS.white, borderRadius: 14, padding: 22, maxHeight: '90vh', overflow: 'auto' }
