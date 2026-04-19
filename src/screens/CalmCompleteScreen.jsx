import { useState } from 'react'
import { motion } from 'framer-motion'

const QUICK_TRIGGERS = [
  { id: 'work', label: '💼 Work' },
  { id: 'social', label: '👥 Social' },
  { id: 'health', label: '🩺 Health' },
  { id: 'family', label: '🏠 Family' },
  { id: 'future', label: '🔮 Future' },
  { id: 'unknown', label: '❓ Not sure' },
]

export default function CalmCompleteScreen({ navigate }) {
  const [showGlow, setShowGlow] = useState(false)
  const [step, setStep] = useState('complete')
  const [selectedTrigger, setSelectedTrigger] = useState(null)
  const [intensity, setIntensity] = useState(3)

  const saveAndGo = (trigger, intensityVal) => {
    const checkIns = JSON.parse(localStorage.getItem('checkIns') || '[]')
    checkIns.push({
      id: Date.now(),
      date: new Date().toISOString(),
      mood: 7,
      note: 'Completed a calm session',
      ...(trigger ? { triggers: [trigger] } : {}),
      ...(intensityVal ? { intensity: intensityVal } : {}),
    })
    localStorage.setItem('checkIns', JSON.stringify(checkIns))
    navigate('home')
  }

  if (step === 'trigger') {
    return (
      <div className="screen screen-content" style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h3 style={{ textAlign: 'center', marginBottom: '8px' }}>One quick thing</h3>
          <p className="text-muted" style={{ textAlign: 'center', marginBottom: '24px', fontSize: '0.9rem' }}>
            What triggered this? (optional)
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px', justifyContent: 'center' }}>
            {QUICK_TRIGGERS.map(t => (
              <button
                key={t.id}
                className={`checkin-chip${selectedTrigger === t.id ? ' checkin-chip--active' : ''}`}
                onClick={() => setSelectedTrigger(prev => prev === t.id ? null : t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <p className="text-muted" style={{ textAlign: 'center', marginBottom: '12px', fontSize: '0.9rem' }}>
            How intense was it?
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                onClick={() => setIntensity(n)}
                style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  border: intensity === n ? '2px solid var(--sage-dark)' : '1.5px solid var(--border)',
                  background: intensity === n ? 'rgba(139,175,141,0.18)' : 'transparent',
                  color: intensity === n ? 'var(--sage-dark)' : 'var(--text-muted)',
                  fontWeight: intensity === n ? 700 : 400,
                  fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="text-muted" style={{ textAlign: 'center', fontSize: '0.78rem', marginBottom: '28px' }}>
            1 = mild &nbsp;·&nbsp; 5 = very intense
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
            <button
              className="checkin-save-btn"
              onClick={() => saveAndGo(selectedTrigger, intensity)}
            >
              Save & Done
            </button>
            <button
              className="checkin-cancel-btn"
              onClick={() => saveAndGo(null, null)}
            >
              Skip
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="screen screen-center">
      <div style={{ marginBottom: '32px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '8px', color: 'var(--text)' }}>You made it through</h2>
        <p className="text-muted">That moment has passed. You're here, you're okay.</p>
      </div>

      <button
        className="breathing-orb"
        onClick={() => setShowGlow(true)}
        style={{
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          ...(showGlow && {
            boxShadow: '0 0 80px rgba(125,206,160,0.8), inset 0 -20px 40px rgba(0,0,0,0.2)',
            animation: 'none',
          }),
        }}
      ></button>

      <div style={{ marginTop: '48px', marginBottom: '32px', textAlign: 'center', padding: '0 24px' }}>
        <div className="clay-card" style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text)' }}>
            You showed up for yourself. You stayed with the discomfort. That takes real courage.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
          <button
            className="clay-btn secondary"
            onClick={() => navigate('check-in')}
            style={{ width: '100%' }}
          >
            📝 Log this moment
          </button>
          <button
            className="clay-btn"
            onClick={() => setStep('trigger')}
            style={{ width: '100%' }}
          >
            ✓ I'm okay now
          </button>
        </div>
      </div>
    </div>
  )
}
