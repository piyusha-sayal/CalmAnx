import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

export default function AuthScreen({ defaultTab = 'signin' }) {
  const { signIn, signUp } = useAuth()
  const [tab, setTab] = useState(defaultTab)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const update = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (tab === 'signup') {
        await signUp(form.email, form.password, form.name)
      } else {
        await signIn(form.email, form.password)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100%',
      background: 'linear-gradient(160deg, #E8F5E9 0%, #F3E5F5 50%, #E3F2FD 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 24px 40px',
    }}>
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center', marginBottom: '36px' }}
      >
        <div style={{
          width: 80, height: 80, borderRadius: '28px',
          background: 'linear-gradient(135deg, #456649, #8BAF8D)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.4rem', margin: '0 auto 16px',
          boxShadow: '0 12px 32px rgba(69,102,73,0.3)',
        }}>
          🧘
        </div>
        <h1 style={{ fontSize: '1.9rem', fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: '#1D1B19', margin: 0 }}>
          CalmAnx
        </h1>
        <p style={{ color: '#424841', fontSize: '0.9rem', marginTop: '6px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          Your pocket anxiety companion
        </p>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{
          width: '100%',
          maxWidth: '380px',
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(20px)',
          borderRadius: '28px',
          padding: '28px 24px',
          boxShadow: '0 8px 40px rgba(29,27,25,0.08)',
          border: '0.5px solid rgba(255,255,255,0.6)',
        }}
      >
        {/* Tab toggle */}
        <div style={{
          display: 'flex',
          background: '#F2EDE9',
          borderRadius: '9999px',
          padding: '4px',
          marginBottom: '28px',
        }}>
          {['signin', 'signup'].map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null) }}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontWeight: 600,
                fontSize: '0.88rem',
                transition: 'all 0.2s',
                background: tab === t ? 'linear-gradient(135deg, #456649, #8BAF8D)' : 'transparent',
                color: tab === t ? '#ffffff' : '#424841',
                boxShadow: tab === t ? '0 4px 12px rgba(69,102,73,0.3)' : 'none',
              }}
            >
              {t === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <AnimatePresence mode="wait">
            {tab === 'signup' && (
              <motion.div
                key="name-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <input
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={update('name')}
                  style={inputStyle}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={update('email')}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={update('password')}
            required
            style={inputStyle}
          />

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  background: '#FEE2E2', color: '#991B1B',
                  borderRadius: '12px', padding: '10px 14px',
                  fontSize: '0.83rem', margin: 0,
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={loading}
            whileTap={{ scale: 0.97 }}
            style={{
              padding: '16px',
              borderRadius: '9999px',
              border: 'none',
              background: loading ? '#C2C8BF' : 'linear-gradient(135deg, #456649, #8BAF8D)',
              color: '#ffffff',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 8px 24px rgba(69,102,73,0.35)',
              marginTop: '4px',
            }}
          >
            {loading ? '...' : tab === 'signin' ? 'Sign In' : 'Create Account'}
          </motion.button>
        </form>
      </motion.div>

      <p style={{
        marginTop: '24px', color: '#424841', fontSize: '0.78rem',
        textAlign: 'center', fontFamily: 'Plus Jakarta Sans, sans-serif',
        maxWidth: '280px', lineHeight: 1.6,
      }}>
        Your data is encrypted and never shared. 💚
      </p>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '14px 18px',
  borderRadius: '14px',
  border: '1.5px solid #E8E3DF',
  background: '#FEFAF4',
  fontFamily: 'Plus Jakarta Sans, sans-serif',
  fontSize: '0.95rem',
  color: '#1D1B19',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
}
