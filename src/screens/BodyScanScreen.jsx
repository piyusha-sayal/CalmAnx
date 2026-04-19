import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'

const ZONES = [
  {
    name: 'Head & Scalp',
    icon: '🧠',
    color: '#B39DDB',
    guide: 'Bring your awareness to the top of your head. Notice any tension, tingling, or warmth. Just observe — no need to change anything.',
  },
  {
    name: 'Face & Jaw',
    icon: '😌',
    color: '#D4A87E',
    guide: 'Soften your forehead. Let your eyes relax. Unclench your jaw and let your lips part slightly. Notice any sensations.',
  },
  {
    name: 'Neck & Shoulders',
    icon: '🤷',
    color: '#6EC6E8',
    guide: 'Slowly roll your shoulders back. Feel the weight of your head resting on your neck. Let go of any tightness you find here.',
  },
  {
    name: 'Chest & Heart',
    icon: '💙',
    color: '#7DCEA0',
    guide: 'Place a hand on your chest if you like. Feel your heartbeat and the rise and fall of your breath. Your chest is safe.',
  },
  {
    name: 'Belly',
    icon: '🌊',
    color: '#8BAF8D',
    guide: 'Allow your belly to soften and expand with each breath. Notice how it gently rises and falls. This is your center.',
  },
  {
    name: 'Hands & Arms',
    icon: '🤲',
    color: '#A89BC4',
    guide: 'Feel the weight of your arms resting. Notice your palms — are they warm or cool? Let your fingers uncurl.',
  },
  {
    name: 'Legs & Feet',
    icon: '🦶',
    color: '#C4909A',
    guide: 'Bring awareness down through your legs to your feet. Feel the ground beneath you. You are held and supported.',
  },
]

const ZONE_DURATION = 18 // seconds per zone

export default function BodyScanScreen({ navigate }) {
  const [zoneIdx, setZoneIdx] = useState(0)
  const [phase, setPhase] = useState('intro') // intro | scanning | done
  const [timeLeft, setTimeLeft] = useState(ZONE_DURATION)
  const timerRef = useRef(null)
  const { speak } = useVoice({ enabled: true })

  const zone = ZONES[zoneIdx]

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const startScan = () => {
    setPhase('scanning')
    setTimeLeft(ZONE_DURATION)
    speak(zone.guide, { rate: 0.75 })
  }

  useEffect(() => {
    if (phase !== 'scanning') return
    if (timeLeft <= 0) {
      if (zoneIdx < ZONES.length - 1) {
        const next = zoneIdx + 1
        setZoneIdx(next)
        setTimeLeft(ZONE_DURATION)
        setTimeout(() => speak(ZONES[next].guide, { rate: 0.75 }), 500)
      } else {
        setPhase('done')
        speak('Your scan is complete. Every part of you has been noticed and acknowledged. Rest here.', { rate: 0.75 })
      }
      return
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [timeLeft, phase, zoneIdx, speak])

  const progress = ((zoneIdx + (phase === 'done' ? 1 : 0)) / ZONES.length) * 100

  return (
    <div className="screen screen-center" style={{ padding: '24px 16px', background: 'transparent' }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: '340px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <button
            onClick={() => navigate('exercises')}
            style={{ background: 'none', border: 'none', color: 'var(--on-surface-var)', fontSize: '1.3rem', cursor: 'pointer' }}
          >
            ←
          </button>
          <h2 style={{ fontSize: '1.1rem' }}>Body Scan</h2>
          <span style={{ color: 'var(--on-surface-var)', fontSize: '0.85rem' }}>{zoneIdx + (phase === 'done' ? 1 : 0)}/{ZONES.length}</span>
        </div>
        <div style={{ height: 6, background: '#1E293B', borderRadius: 3, overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6 }}
            style={{ height: '100%', background: zone?.color || '#8BAF8D', borderRadius: 3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'done' ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', maxWidth: '320px' }}
          >
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{ fontSize: '4rem', marginBottom: '20px' }}
            >
              ✨
            </motion.div>
            <h2 style={{ color: '#A89BC4', marginBottom: '12px' }}>Scan Complete</h2>
            <p style={{ color: 'var(--on-surface-var)', lineHeight: 1.6, marginBottom: '32px' }}>
              You've traveled through your whole body with kindness. Carry this awareness with you.
            </p>
            <button className="clay-btn secondary" onClick={() => navigate('exercises')} style={{ width: '100%' }}>
              ← Back to Exercises
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={zoneIdx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            style={{ textAlign: 'center', width: '100%', maxWidth: '320px' }}
          >
            {/* Zone icon */}
            <motion.div
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{
                fontSize: '5rem', marginBottom: '20px',
                filter: `drop-shadow(0 0 20px ${zone.color}60)`,
              }}
            >
              {zone.icon}
            </motion.div>

            <h3 style={{ color: zone.color, fontSize: '1.4rem', marginBottom: '16px' }}>{zone.name}</h3>

            {phase === 'intro' ? (
              <>
                <p style={{ color: 'var(--on-surface-var)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '32px' }}>
                  A slow, mindful journey through your body — from head to feet. Each zone gets its own moment.
                </p>
                <motion.button
                  className="clay-btn primary"
                  onClick={startScan}
                  whileTap={{ scale: 0.96 }}
                  style={{ width: '100%', background: zone.color, border: 'none', color: 'var(--on-surface)', fontWeight: 600 }}
                >
                  Begin Scan
                </motion.button>
              </>
            ) : (
              <>
                {/* Breathing pulse visual */}
                <motion.div
                  animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    width: 100, height: 100, borderRadius: '50%',
                    background: `radial-gradient(circle, ${zone.color}40, ${zone.color}10)`,
                    border: `2px solid ${zone.color}50`,
                    margin: '0 auto 20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <span style={{ color: zone.color, fontWeight: 700, fontSize: '1.4rem' }}>{timeLeft}</span>
                </motion.div>

                <p style={{ color: 'var(--on-surface-var)', fontSize: '0.88rem', lineHeight: 1.65 }}>
                  {zone.guide}
                </p>

                {/* Next zone preview */}
                {zoneIdx < ZONES.length - 1 && (
                  <p style={{ color: '#475569', fontSize: '0.78rem', marginTop: '20px' }}>
                    Next: {ZONES[zoneIdx + 1].name}
                  </p>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'scanning' && (
        <div style={{ marginTop: 'auto', paddingTop: '24px' }}>
          <button
            onClick={() => navigate('exercises')}
            style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.82rem', cursor: 'pointer' }}
          >
            End session
          </button>
        </div>
      )}
    </div>
  )
}
