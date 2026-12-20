export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?'
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function parseBudgetNum(str) {
  if (typeof str === 'number') return str
  if (!str) return 0
  const s = String(str).toLowerCase().replace(/[₹,\s]/g, '')
  const m = s.match(/^([\d.]+)(cr|l|k)?/)
  if (!m) return Number(s) || 0
  const n = parseFloat(m[1])
  if (m[2] === 'cr') return n * 10000000
  if (m[2] === 'l') return n * 100000
  if (m[2] === 'k') return n * 1000
  return n
}

export function sameId(a, b) {
  return String(a) === String(b)
}

export function displayName(user) {
  if (!user) return ''
  if (user.firstName || user.lastName) {
    return [user.firstName, user.lastName].filter(Boolean).join(' ')
  }
  return user.name || user.email || ''
}
