import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { computeNudges, dismissNudge } from '../hooks/useSmartNudges'

const MOODS = [
  { emoji: '😌', label: 'Calm' },
  { emoji: '😊', label: 'Good' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '😔', label: 'Low' },
]

const QUICK_ACTIONS = [
  { icon: '🫧', label: 'Quick Calm', sub: 'Short meditations', screen: 'quick-calm', bg: '#C6ECC7' },
  { icon: '🤍', label: 'Guide Me', sub: 'Emotional support', screen: 'companion', bg: '#E2D3FF' },
  { icon: '🧘', label: 'Exercises', sub: 'Guided practices', screen: 'exercises', bg: '#E9DDFF' },
  { icon: '🎮', label: 'Calm Games', sub: 'Interactive focus', screen: 'games', bg: '#FFD9DF' },
  { icon: '📚', label: 'Learn', sub: 'Mental wellness tips', screen: 'learn', bg: '#F0B8C2' },
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  if (h < 21) return 'Good evening'
  return 'Good night'
}

export default function HomeScreen({ navigate }) {
  const [selectedMood, setSelectedMood] = useState(null)
  const [nudge, setNudge] = useState(null)
  const [streak, setStreak] = useState(0)
  const longPressRef = useRef(null)

  useEffect(() => {
    const checkIns = JSON.parse(localStorage.getItem('checkIns') || '[]')
    const nudges = computeNudges(checkIns)
    setNudge(nudges[0] || null)
    const uniqueDays = new Set(checkIns.map(c => new Date(c.date).toDateString()))
    let s = 0
    const now = new Date()
    for (let i = 0; i < 30; i++) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      if (uniqueDays.has(d.toDateString())) s++
      else break
    }
    setStreak(s)
  }, [])

  const handleDismiss = () => {
    if (nudge) { dismissNudge(nudge.key); setNudge(null) }
  }

  const handleNudgeAction = () => {
    if (nudge) { dismissNudge(nudge.key); navigate(nudge.action.screen) }
  }

  const startLongPress = () => {
    longPressRef.current = setTimeout(() => navigate('emergency'), 1500)
  }

  const cancelLongPress = () => {
    if (longPressRef.current) { clearTimeout(longPressRef.current); longPressRef.current = null }
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()

  return (
    <div className="home-screen">

      {/* Header */}
      <div className="home-header">
        <p className="greeting-date">{today}</p>
        <h1 className="greeting-title">{getGreeting()} 👋</h1>
        <h2 className="greeting-question">How are you feeling today?</h2>
      </div>

      {/* Streak badge */}
      {streak >= 2 && (
        <motion.div
          className="streak-badge-wrap"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}
        >
          <span className="streak-badge">
            🔥 {streak}-day streak — keep it going!
          </span>
        </motion.div>
      )}

      {/* Mood chips */}
      <div className="mood-chips">
        {MOODS.map(m => (
          <motion.button
            key={m.emoji}
            className={`mood-chip ${selectedMood === m.emoji ? 'active' : ''}`}
            onClick={() => setSelectedMood(prev => prev === m.emoji ? null : m.emoji)}
            whileTap={{ scale: 0.92 }}
          >
            <span className="mood-emoji">{m.emoji}</span>
            <span className="mood-label">{m.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Smart Nudge */}
      <AnimatePresence>
        {nudge && (
          <motion.div
            className="nudge-card"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="nudge-icon-wrap">
              <span style={{ fontSize: '1rem' }}>{nudge.icon}</span>
            </div>
            <p className="nudge-text">{nudge.text}</p>
            <button className="nudge-action" onClick={handleNudgeAction}>
              {nudge.action.label}
            </button>
            <button className="nudge-dismiss" onClick={handleDismiss}>×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary CTA Card */}
      <div className="home-cta-section">
        <motion.div
          className="home-cta-card"
          onClick={() => navigate('state-select')}
          onMouseDown={startLongPress}
          onMouseUp={cancelLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={cancelLongPress}
          whileTap={{ scale: 0.98 }}
        >
          <div className="home-cta-badge">
            <div className="home-cta-badge-icon">💨</div>
            <span className="home-cta-badge-text">Instant Relief</span>
          </div>
          <h3 className="home-cta-title">I feel anxious</h3>
          <p className="home-cta-desc">Take a moment to ground yourself with our guided support session.</p>
          <div className="home-cta-btn">Start now</div>
          <p className="home-cta-hold-hint">Hold for emergency</p>
          <div className="home-cta-ring1" />
          <div className="home-cta-ring2" />
        </motion.div>
      </div>

      {/* Quick Actions Grid */}
      <div className="quick-grid">
        {QUICK_ACTIONS.map((item, i) => (
          <motion.button
            key={item.screen}
            className="quick-card"
            onClick={() => navigate(item.screen)}
            style={{ background: item.bg }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * i, duration: 0.3 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="quick-icon-wrap">
              <span className="quick-icon">{item.icon}</span>
            </div>
            <div>
              <div className="quick-label">{item.label}</div>
              <div className="quick-sub">{item.sub}</div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Tip strip */}
      <div className="tip-strip">
        💚 You're not alone. Anxiety is your mind trying to protect you. It will pass.
      </div>

      {/* Spacer for FAB */}
      <div style={{ height: '80px' }} />

      {/* Floating Check-In FAB */}
      <div className="fab-checkin-wrap">
        <motion.button
          className="fab-checkin"
          onClick={() => navigate('check-in')}
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.04 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 20 }}
        >
          <span>📊</span>
          <span className="fab-label">Check-In Now</span>
        </motion.button>
      </div>
    </div>
  )
}
