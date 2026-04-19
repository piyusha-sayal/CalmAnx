const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

// PBKDF2 password hashing
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
  const hashHex = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('')
  return `${saltHex}:${hashHex}`
}

async function verifyPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(':')
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(b => parseInt(b, 16)))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
  const computed = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('')
  return computed === hashHex
}

// JWT (HS256)
function b64url(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}
function b64urlBytes(bytes) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function createJWT(payload, secret) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = b64url(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 }))
  const data = `${header}.${body}`
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  return `${data}.${b64urlBytes(new Uint8Array(sig))}`
}

async function verifyJWT(token, secret) {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, body, signature] = parts
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const sigBytes = Uint8Array.from(atob(signature.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(`${header}.${body}`))
  if (!valid) return null
  const payload = JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/')))
  if (payload.exp < Math.floor(Date.now() / 1000)) return null
  return payload
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS })

    // POST /api/auth/signup
    if (url.pathname === '/api/auth/signup' && request.method === 'POST') {
      let body
      try { body = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
      const { email, password, name = '' } = body

      if (!email || !password) return json({ error: 'Email and password are required' }, 400)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Invalid email address' }, 400)
      if (password.length < 6) return json({ error: 'Password must be at least 6 characters' }, 400)

      const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email.toLowerCase()).first()
      if (existing) return json({ error: 'Email is already registered' }, 409)

      const passwordHash = await hashPassword(password)
      const row = await env.DB.prepare(
        'INSERT INTO users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?) RETURNING id'
      ).bind(email.toLowerCase(), name.trim(), passwordHash, new Date().toISOString()).first()

      const token = await createJWT({ userId: row.id, email: email.toLowerCase() }, env.JWT_SECRET)
      return json({ token, user: { id: row.id, email: email.toLowerCase(), name: name.trim() } })
    }

    // POST /api/auth/signin
    if (url.pathname === '/api/auth/signin' && request.method === 'POST') {
      let body
      try { body = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
      const { email, password } = body

      if (!email || !password) return json({ error: 'Email and password are required' }, 400)

      const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email.toLowerCase()).first()
      if (!user) return json({ error: 'Invalid email or password' }, 401)

      const valid = await verifyPassword(password, user.password_hash)
      if (!valid) return json({ error: 'Invalid email or password' }, 401)

      const token = await createJWT({ userId: user.id, email: user.email }, env.JWT_SECRET)
      return json({ token, user: { id: user.id, email: user.email, name: user.name } })
    }

    // GET /api/auth/me
    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      const authHeader = request.headers.get('Authorization')
      if (!authHeader?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401)

      const payload = await verifyJWT(authHeader.slice(7), env.JWT_SECRET)
      if (!payload) return json({ error: 'Invalid or expired token' }, 401)

      const user = await env.DB.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').bind(payload.userId).first()
      if (!user) return json({ error: 'User not found' }, 404)

      return json({ user })
    }

    return json({ error: 'Not found' }, 404)
  },
}
