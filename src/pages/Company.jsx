import { useEffect, useState } from 'react'
import TopBar from '../components/TopBar'
import { useCRM } from '../contexts/CRMContext'
import { useNotify } from '../contexts/NotificationContext'
import { COLORS, btnGold, inputStyle } from '../utils/constants'

export default function Company() {
  const { company, updateCompany } = useCRM()
  const { success, error } = useNotify()
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (company) setForm({ ...company })
  }, [company])

  if (!form) {
    return (
      <div>
        <TopBar title="Company" />
        <div style={{ padding: 40, color: COLORS.textMuted }}>Loading company settings…</div>
      </div>
    )
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateCompany({ ...form, lastModifiedAt: new Date().toISOString().slice(0, 10) })
      success('Company settings saved')
    } catch (err) {
      error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <TopBar title="Company" subtitle="Organization settings" />
      <form onSubmit={save} className="page-content" style={{ maxWidth: 720 }}>
        <div className="form-grid-2" style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
          {[
            ['name', 'Company name'],
            ['tagline', 'Tagline'],
            ['email', 'Email'],
            ['phone', 'Phone'],
            ['website', 'Website'],
            ['gstin', 'GSTIN'],
            ['rera', 'RERA'],
          ].map(([k, lab]) => (
            <div key={k} style={{ gridColumn: k === 'tagline' ? '1 / -1' : undefined }}>
              <label style={label}>{lab}</label>
              <input style={inputStyle} value={form[k] || ''} onChange={(e) => set(k, e.target.value)} />
            </div>
          ))}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={label}>Address</label>
            <textarea rows={2} style={{ ...inputStyle, resize: 'vertical' }} value={form.address || ''} onChange={(e) => set('address', e.target.value)} />
          </div>
          <div>
            <label style={label}>Working hours start</label>
            <input style={inputStyle} value={form.workingHoursStart || ''} onChange={(e) => set('workingHoursStart', e.target.value)} />
          </div>
          <div>
            <label style={label}>Working hours end</label>
            <input style={inputStyle} value={form.workingHoursEnd || ''} onChange={(e) => set('workingHoursEnd', e.target.value)} />
          </div>
          <div>
            <label style={label}>Max leads / agent</label>
            <input type="number" style={inputStyle} value={form.maxLeadsPerAgent ?? ''} onChange={(e) => set('maxLeadsPerAgent', Number(e.target.value))} />
          </div>
          <div>
            <label style={label}>Lead expiry (days)</label>
            <input type="number" style={inputStyle} value={form.leadExpiryDays ?? ''} onChange={(e) => set('leadExpiryDays', Number(e.target.value))} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="submit" disabled={saving} style={btnGold}>
              {saving ? 'Saving…' : 'Save company settings'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

const label = { display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.textMuted, marginBottom: 4 }
