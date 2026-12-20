import { useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, CITIES, btnGold, btnGhost, btnDangerSmall, inputStyle } from '../utils/constants'
import { ROLE_LABELS } from '../data/roleConfig'
import { initials } from '../utils/helpers'

const empty = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'sales_agent',
  phone: '+91 ',
  city: CITIES[0],
  jobTitle: '',
  salary: '',
  department: '',
  status: 'active',
  employeeId: '',
}

export default function UserManagement() {
  const { users, addUser, updateUser, deleteUser } = useCRM()
  const { success, error } = useNotify()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)

  const openNew = () => {
    setForm({ ...empty, createdAt: new Date().toISOString().slice(0, 10) })
    setEditing('new')
  }

  const openEdit = (u) => {
    setForm({ ...u, password: '' })
    setEditing(u.id)
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      const name = `${form.firstName} ${form.lastName}`.trim()
      const payload = {
        ...form,
        name,
        avatar: initials(name),
        profileLogo: form.profileLogo ?? null,
      }
      if (editing === 'new') {
        if (!payload.password) throw new Error('Password required')
        await addUser({ ...payload, changeLog: [], createdBy: 1, reportTo: null, address: '', lastLogin: null })
        success('User created')
      } else {
        if (!payload.password) {
          const { password: _p, ...rest } = payload
          await updateUser(editing, rest)
        } else {
          await updateUser(editing, payload)
        }
        success('User updated')
      }
      setEditing(null)
    } catch (err) {
      error(err.message)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await deleteUser(id)
      success('User deleted')
    } catch (err) {
      error(err.message)
    }
  }

  return (
    <div>
      <TopBar
        title="User Management"
        subtitle="Staff accounts and roles"
        actions={
          <button type="button" onClick={openNew} style={btnGold}>
            + Add user
          </button>
        }
      />
      <div className="page-content">
        <div className="table-scroll" style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 800 }}>
            <thead>
              <tr style={{ background: COLORS.navy, textAlign: 'left' }}>
                {['Name', 'Email', 'Role', 'Department', 'City', 'Status', ''].map((h) => (
                  <th key={h || 'a'} style={{ padding: '12px 14px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: COLORS.goldLight, fontWeight: 650 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: '11px 12px', fontWeight: 600, color: COLORS.navy }}>{u.name || `${u.firstName} ${u.lastName}`}</td>
                  <td style={{ padding: '11px 12px' }}>{u.email}</td>
                  <td style={{ padding: '11px 12px' }}>{ROLE_LABELS[u.role] || u.role}</td>
                  <td style={{ padding: '11px 12px' }}>{u.department}</td>
                  <td style={{ padding: '11px 12px' }}>{u.city}</td>
                  <td style={{ padding: '11px 12px', color: u.status === 'active' ? COLORS.green : COLORS.red }}>{u.status}</td>
                  <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                    <button type="button" style={btnGhost} onClick={() => openEdit(u)}>Edit</button>{' '}
                    {String(u.id) !== '1' && (
                      <button type="button" style={btnDangerSmall} onClick={() => remove(u.id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.45)', zIndex: 100, display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setEditing(null)}>
          <form className="stack-sm" onClick={(e) => e.stopPropagation()} onSubmit={save} style={{ width: 'min(520px,100%)', background: COLORS.white, borderRadius: 14, padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, maxHeight: '90vh', overflow: 'auto' }}>
            <h2 style={{ gridColumn: '1 / -1', margin: 0, fontSize: 18, color: COLORS.navy }}>{editing === 'new' ? 'Add user' : 'Edit user'}</h2>
            {[
              ['firstName', 'First name'],
              ['lastName', 'Last name'],
              ['email', 'Email'],
              ['password', editing === 'new' ? 'Password' : 'Password (leave blank to keep)'],
              ['phone', 'Phone'],
              ['jobTitle', 'Job title'],
              ['salary', 'Salary'],
              ['department', 'Department'],
              ['employeeId', 'Employee ID'],
            ].map(([k, lab]) => (
              <div key={k} style={{ gridColumn: k === 'email' || k === 'password' ? '1 / -1' : undefined }}>
                <label style={label}>{lab}</label>
                <input
                  type={k === 'password' ? 'password' : 'text'}
                  required={editing === 'new' ? ['firstName', 'lastName', 'email', 'password'].includes(k) : ['firstName', 'lastName', 'email'].includes(k)}
                  style={inputStyle}
                  value={form[k] || ''}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </div>
            ))}
            <div>
              <label style={label}>Role</label>
              <select style={inputStyle} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={label}>City</label>
              <select style={inputStyle} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                {CITIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
              <button type="button" onClick={() => setEditing(null)} style={btnGhost}>Cancel</button>
              <button type="submit" style={btnGold}>Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

const label = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4 }
