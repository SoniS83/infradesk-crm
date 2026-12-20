import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PORT = Number(process.env.PORT) || 3012
const HOST = process.env.HOST || '0.0.0.0'
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : __dirname
const DB_PATH = path.join(DATA_DIR, 'db.json')
const SECRET_PATH = path.join(DATA_DIR, '.session-secret')
const PUBLIC_DIR = path.join(__dirname, 'public')
const DIST_DIR = path.join(__dirname, 'dist')
const UPLOADS_DIR = process.env.DATA_DIR ? path.join(DATA_DIR, 'uploads') : path.join(PUBLIC_DIR, 'uploads')
const AVATAR_DIR = path.join(UPLOADS_DIR, 'avatars')
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000

const COLLECTIONS = [
  'users',
  'leads',
  'properties',
  'agents',
  'tickets',
  'callLogs',
  'company',
  'campaigns',
  'helpRequests',
  'notices',
  'ads',
]

const COLLECTION_ROLES = {
  ads: ['super_admin', 'marketing'],
}

const AD_PLATFORMS = {
  instagram: 'Instagram',
  facebook: 'Facebook Ads',
  youtube: 'YouTube Ads',
  google: 'Google Ads',
  linkedin: 'LinkedIn Ads',
  whatsapp: 'WhatsApp',
}

fs.mkdirSync(AVATAR_DIR, { recursive: true })

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
}

function writeDb(db) {
  const tmp = `${DB_PATH}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 })
  fs.renameSync(tmp, DB_PATH)
}

function loadSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  if (!fs.existsSync(SECRET_PATH)) {
    fs.writeFileSync(SECRET_PATH, crypto.randomBytes(48).toString('hex'), { mode: 0o600 })
  }
  return fs.readFileSync(SECRET_PATH, 'utf-8').trim()
}
const SECRET = loadSecret()

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('scrypt$')) return false
  const [, salt, hash] = stored.split('$')
  const expected = Buffer.from(hash, 'hex')
  const actual = crypto.scryptSync(String(password), salt, expected.length)
  return crypto.timingSafeEqual(expected, actual)
}

function migratePasswords() {
  const db = readDb()
  let changed = false
  for (const u of db.users || []) {
    if (u.password != null && u.password !== '') {
      u.passwordHash = hashPassword(u.password)
      changed = true
    }
    if ('password' in u) {
      delete u.password
      changed = true
    }
  }
  if (changed) writeDb(db)
}
migratePasswords()

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url')
  return `${body}.${sig}`
}

function verifyToken(token) {
  const [body, sig] = String(token || '').split('.')
  if (!body || !sig) return null
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url')
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString())
  return payload.exp > Date.now() ? payload : null
}

function publicUser(u) {
  if (!u) return u
  const { password: _p, passwordHash: _h, ...safe } = u
  return safe
}

function sanitize(name, data) {
  if (name !== 'users') return data
  return Array.isArray(data) ? data.map(publicUser) : publicUser(data)
}

const PROTECTED_USER_FIELDS = ['role', 'status', 'employeeId', 'salary']

function prepareUserWrite(req, existing) {
  const body = { ...req.body }
  const password = body.password
  delete body.password
  delete body.passwordHash
  if (!isAdmin(req.user)) {
    for (const f of PROTECTED_USER_FIELDS) {
      if (existing) body[f] = existing[f]
      else delete body[f]
    }
  }
  if (password) body.passwordHash = hashPassword(password)
  else if (existing?.passwordHash) body.passwordHash = existing.passwordHash
  return body
}

function isAdmin(user) {
  return user?.role === 'super_admin'
}

function genId() {
  return Math.random().toString(36).slice(2, 11) + Math.random().toString(36).slice(2, 4)
}

function matchId(a, b) {
  return String(a) === String(b)
}

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 'loopback')
if (!process.env.DATA_DIR) app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use('/uploads', express.static(UPLOADS_DIR, { dotfiles: 'deny' }))
app.use(express.static(PUBLIC_DIR, { dotfiles: 'deny' }))

const loginAttempts = new Map()

app.post('/api/auth/login', (req, res) => {
  const key = req.ip
  const now = Date.now()
  const recent = (loginAttempts.get(key) || []).filter((t) => now - t < 15 * 60 * 1000)
  if (recent.length >= 10) {
    return res.status(429).json({ error: 'Too many login attempts. Try again in 15 minutes.' })
  }
  const { email, password } = req.body || {}
  const db = readDb()
  const found = (db.users || []).find(
    (u) => u.email?.toLowerCase() === String(email || '').trim().toLowerCase(),
  )
  if (!found || !verifyPassword(password || '', found.passwordHash)) {
    recent.push(now)
    loginAttempts.set(key, recent)
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  if (found.status && found.status !== 'active') {
    return res.status(403).json({ error: 'Account is inactive' })
  }
  loginAttempts.delete(key)
  found.lastLogin = new Date().toISOString()
  writeDb(db)
  const token = sign({ id: found.id, role: found.role, exp: now + TOKEN_TTL_MS })
  res.json({ token, user: publicUser(found) })
})

app.get('/api', (_req, res) => {
  res.json({ status: 'ok' })
})

function parseBudgetNum(str) {
  const s = String(str || '').toLowerCase().replace(/[₹,\s]/g, '')
  const m = s.match(/^([\d.]+)(cr|l|lac|lakh|k)?/)
  if (!m) return 0
  const n = parseFloat(m[1]) || 0
  if (m[2] === 'cr') return n * 10000000
  if (m[2] && m[2].startsWith('l')) return n * 100000
  if (m[2] === 'k') return n * 1000
  return n
}

function clean(value, max) {
  return String(value ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)
}

function publicCompany(db) {
  const c = Array.isArray(db.company) ? db.company[0] : db.company
  if (!c) return null
  const keys = ['name', 'tagline', 'email', 'phone', 'website', 'address', 'rera', 'logo', 'logoText', 'primaryColor', 'secondaryColor', 'accentColor']
  return Object.fromEntries(keys.map((k) => [k, c[k] ?? null]))
}

function publicProperty(p) {
  const keys = ['id', 'name', 'type', 'location', 'price', 'units', 'availableUnits', 'status', 'possession', 'area', 'amenities', 'image', 'description']
  return Object.fromEntries(keys.map((k) => [k, p[k] ?? null]))
}

app.get('/api/public/site', (_req, res) => {
  const db = readDb()
  res.json({
    company: publicCompany(db),
    properties: (db.properties || []).map(publicProperty),
  })
})

app.get('/api/public/forms/:slug', (req, res) => {
  const db = readDb()
  const ad = (db.ads || []).find((a) => a.slug === req.params.slug)
  if (!ad || ad.status !== 'Active') return res.status(404).json({ error: 'This form is no longer available' })
  const property = (db.properties || []).find((p) => matchId(p.id, ad.propertyId))
  res.json({
    slug: ad.slug,
    platform: ad.platform,
    headline: ad.headline || ad.name,
    description: ad.description || '',
    offer: ad.offer || '',
    property: property ? publicProperty(property) : null,
    company: publicCompany(db),
  })
})

const publicLeadHits = new Map()

app.post('/api/public/leads', (req, res) => {
  const now = Date.now()
  const recent = (publicLeadHits.get(req.ip) || []).filter((t) => now - t < 60 * 60 * 1000)
  if (recent.length >= 10) {
    return res.status(429).json({ error: 'Too many submissions. Please try again later.' })
  }
  const body = req.body || {}
  if (body.website) return res.status(201).json({ ok: true })

  const name = clean(body.name, 80)
  const phone = clean(body.phone, 20)
  const email = clean(body.email, 120)
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name' })
  if (phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Please enter a valid phone number' })
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email' })
  }

  const db = readDb()
  let ad = null
  if (body.form) {
    ad = (db.ads || []).find((a) => a.slug === String(body.form))
    if (!ad || ad.status !== 'Active') return res.status(404).json({ error: 'This form is no longer available' })
  }
  const propertyId = ad?.propertyId || clean(body.propertyId, 40)
  const property = (db.properties || []).find((p) => matchId(p.id, propertyId))
  const budget = clean(body.budget, 30)
  const iso = new Date().toISOString()

  const lead = {
    id: genId(),
    name,
    phone,
    email,
    source: ad ? AD_PLATFORMS[ad.platform] || 'Website' : 'Website',
    stage: 'New Lead',
    property: property?.type || '',
    propertyId: property ? String(property.id) : '',
    propertyName: property?.name || '',
    budget,
    budgetNum: parseBudgetNum(budget),
    city: clean(body.city, 50),
    priority: 'Warm',
    assigned: '',
    assignedId: '',
    date: iso.slice(0, 10),
    notes: clean(body.message, 1000),
    followUp: '',
    calls: 0,
    emails: 0,
    status: 'active',
    lastActivity: iso,
    createdAt: iso,
    createdBy: 'public',
    siteVisitDone: false,
    adId: ad ? String(ad.id) : '',
    campaign: ad?.name || 'Website contact form',
  }
  if (!db.leads) db.leads = []
  db.leads.push(lead)
  writeDb(db)
  recent.push(now)
  publicLeadHits.set(req.ip, recent)
  res.status(201).json({ ok: true })
})

app.use('/api', (req, res, next) => {
  const header = req.get('authorization') || ''
  const payload = verifyToken(header.replace(/^Bearer\s+/i, ''))
  if (!payload) return res.status(401).json({ error: 'Not authenticated' })
  const user = (readDb().users || []).find((u) => matchId(u.id, payload.id))
  if (!user || (user.status && user.status !== 'active')) {
    return res.status(401).json({ error: 'Not authenticated' })
  }
  req.user = user
  next()
})

app.get('/api/auth/me', (req, res) => {
  res.json(publicUser(req.user))
})

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const userId = req.body?.userId || 'user'
    const orig = path.extname(file.originalname || '').toLowerCase()
    const fromMime = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    }
    const ext = orig || fromMime[file.mimetype] || '.jpg'
    const safe = String(userId).replace(/[^a-zA-Z0-9_-]/g, '') || 'user'
    cb(null, `${safe}-${Date.now()}${ext}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\//.test(file.mimetype)) cb(null, true)
    else cb(new Error('Only image uploads are allowed'))
  },
})

app.post('/api/upload/avatar', (req, res) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' })
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
    const url = `/uploads/avatars/${req.file.filename}`
    res.json({ url })
  })
})

function canWriteUser(req, targetId) {
  return isAdmin(req.user) || (targetId != null && matchId(targetId, req.user.id))
}

for (const [name, roles] of Object.entries(COLLECTION_ROLES)) {
  app.use(`/api/${name}`, (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' })
    next()
  })
}

function prepareAdCreate(req) {
  const body = { ...req.body }
  if (!AD_PLATFORMS[body.platform]) throw Object.assign(new Error('Unknown ad platform'), { status: 400 })
  return {
    ...body,
    slug: crypto.randomBytes(6).toString('hex'),
    source: AD_PLATFORMS[body.platform],
    status: body.status || 'Active',
    createdAt: new Date().toISOString(),
    createdBy: String(req.user.id),
  }
}

function prepareAdUpdate(body, existing) {
  const { slug: _s, platform: _p, source: _src, createdAt: _c, createdBy: _b, ...rest } = body
  return { ...rest, slug: existing.slug, platform: existing.platform, source: existing.source, createdAt: existing.createdAt, createdBy: existing.createdBy }
}

for (const name of COLLECTIONS) {
  app.get(`/api/${name}`, (_req, res) => {
    try {
      const db = readDb()
      res.json(sanitize(name, db[name] || []))
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  app.get(`/api/${name}/:id`, (req, res) => {
    try {
      const db = readDb()
      const item = (db[name] || []).find((x) => matchId(x.id, req.params.id))
      if (!item) return res.status(404).json({ error: 'Not found' })
      res.json(sanitize(name, item))
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  app.post(`/api/${name}`, (req, res) => {
    try {
      const db = readDb()
      if (!db[name]) db[name] = []
      if (name === 'users' && !isAdmin(req.user)) return res.status(403).json({ error: 'Forbidden' })
      let item
      if (name === 'users') item = prepareUserWrite(req, null)
      else if (name === 'ads') item = prepareAdCreate(req)
      else item = { ...req.body }
      if (item.id == null || item.id === '') item.id = genId()
      db[name].push(item)
      writeDb(db)
      res.status(201).json(sanitize(name, item))
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  app.put(`/api/${name}/:id`, (req, res) => {
    try {
      const db = readDb()
      const list = db[name] || []
      const idx = list.findIndex((x) => matchId(x.id, req.params.id))
      if (idx === -1) return res.status(404).json({ error: 'Not found' })
      if (name === 'users' && !canWriteUser(req, list[idx].id)) return res.status(403).json({ error: 'Forbidden' })
      let body = req.body
      if (name === 'users') body = prepareUserWrite(req, list[idx])
      else if (name === 'ads') body = prepareAdUpdate(req.body, list[idx])
      const updated = { ...body, id: list[idx].id }
      list[idx] = updated
      db[name] = list
      writeDb(db)
      res.json(sanitize(name, updated))
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  app.patch(`/api/${name}/:id`, (req, res) => {
    try {
      const db = readDb()
      const list = db[name] || []
      const idx = list.findIndex((x) => matchId(x.id, req.params.id))
      if (idx === -1) return res.status(404).json({ error: 'Not found' })
      if (name === 'users' && !canWriteUser(req, list[idx].id)) return res.status(403).json({ error: 'Forbidden' })
      let body = req.body
      if (name === 'users') body = prepareUserWrite(req, list[idx])
      else if (name === 'ads') body = prepareAdUpdate({ ...list[idx], ...req.body }, list[idx])
      const updated = { ...list[idx], ...body, id: list[idx].id }
      list[idx] = updated
      db[name] = list
      writeDb(db)
      res.json(sanitize(name, updated))
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  app.delete(`/api/${name}/:id`, (req, res) => {
    try {
      const db = readDb()
      const list = db[name] || []
      const idx = list.findIndex((x) => matchId(x.id, req.params.id))
      if (idx === -1) return res.status(404).json({ error: 'Not found' })
      if (name === 'users' && !isAdmin(req.user)) return res.status(403).json({ error: 'Forbidden' })
      list.splice(idx, 1)
      db[name] = list
      writeDb(db)
      res.status(200).json({})
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })
}

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: err.message || 'Server error' })
})

app.listen(PORT, HOST, () => {
  console.log(`PropDesk API listening on http://${HOST}:${PORT} (data: ${DATA_DIR})`)
})
