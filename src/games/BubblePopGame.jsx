import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const THOUGHTS = ['worry', 'what if?', 'panic', 'stress', 'fear', 'doubt', 'overwhelm', 'dread', 'tense', 'spiral', 'not enough', 'too much']
const COLORS = [
  { bg: 'rgba(123,104,238,0.3)', border: '#7B68EE', glow: '#7B68EE44' },
  { bg: 'rgba(135,206,235,0.3)', border: '#87CEEB', glow: '#87CEEB44' },
  { bg: 'rgba(152,216,200,0.3)', border: '#98D8C8', glow: '#98D8C844' },
  { bg: 'rgba(221,160,221,0.3)', border: '#DDA0DD', glow: '#DDA0DD44' },
  { bg: 'rgba(240,184,208,0.3)', border: '#F0B8D0', glow: '#F0B8D044' },
]
const TARGET = 10

let nextId = 0

function makeBubble() {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)]
  return {
    id: ++nextId,
    x: 8 + Math.random() * 80,
    label: THOUGHTS[Math.floor(Math.random() * THOUGHTS.length)],
    size: 70 + Math.random() * 40,
    duration: 6 + Math.random() * 5,
    color,
    popping: false,
  }
}

export default function BubblePopGame({ onBack }) {
  const [bubbles, setBubbles] = useState([])
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    // Spawn initial batch
    setBubbles([makeBubble(), makeBubble(), makeBubble()])

    const interval = setInterval(() => {
      setBubbles(prev => {
        if (prev.length >= 10) return prev
        return [...prev, makeBubble()]
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const popBubble = (id) => {
    setBubbles(prev => prev.map(b => b.id === id ? { ...b, popping: true } : b))
    setTimeout(() => setBubbles(prev => prev.filter(b => b.id !== id)), 350)

    setScore(prev => {
      const next = prev + 1
      if (next >= TARGET) setTimeout(() => setDone(true), 500)
      return next
    })
  }

  const removeBubble = (id) => {
    setBubbles(prev => prev.filter(b => b.id !== id))
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '20px', padding: '32px', textAlign: 'center' }}
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8 }}
          style={{ fontSize: '4rem' }}
        >
          ✨
        </motion.div>
        <h2 style={{ fontSize: '1.6rem', color: '#7DCEA0' }}>10 worries released!</h2>
        <p style={{ color: '#94A3B8', lineHeight: 1.6 }}>
          Each bubble you popped was a thought you chose to let go. That takes courage.
        </p>
        <button className="clay-btn" onClick={onBack} style={{ marginTop: '8px' }}>Back to Games</button>
      </motion.div>
    )
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: 'radial-gradient(ellipse at bottom, #1a1f35 0%, #0F172A 70%)' }}>
      {/* Header */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px', textAlign: 'center', zIndex: 20, background: 'linear-gradient(to bottom, #0F172A 60%, transparent)' }}>
        <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginBottom: '6px' }}>Tap your worries to release them</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}>
          {Array.from({ length: TARGET }).map((_, i) => (
            <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: i < score ? '#7B68EE' : '#1E293B', transition: 'background 0.3s', boxShadow: i < score ? '0 0 6px #7B68EE' : 'none' }} />
          ))}
        </div>
      </div>

      {/* Bubbles */}
      <AnimatePresence>
        {bubbles.map(bubble => (
          <motion.div
            key={bubble.id}
            initial={{ y: '110vh', opacity: 0, scale: 0.5 }}
            animate={bubble.popping
              ? { scale: [1, 1.8, 0], opacity: [1, 0.8, 0] }
              : { y: `-${bubble.size + 40}px`, opacity: [0, 1, 1, 0.8], scale: 1 }
            }
            transition={bubble.popping
              ? { duration: 0.35, ease: 'easeOut' }
              : { duration: bubble.duration, ease: 'linear', opacity: { times: [0, 0.05, 0.85, 1] } }
            }
            onAnimationComplete={() => { if (!bubble.popping) removeBubble(bubble.id) }}
            onClick={() => { if (!bubble.popping) popBubble(bubble.id) }}
            style={{
              position: 'absolute',
              left: `${bubble.x}%`,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              borderRadius: '50%',
              background: bubble.color.bg,
              border: `1.5px solid ${bubble.color.border}`,
              boxShadow: `0 0 20px ${bubble.color.glow}, inset 0 2px 4px rgba(255,255,255,0.15)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              fontSize: `${bubble.size * 0.18}px`,
              color: 'white',
              fontWeight: '500',
              textAlign: 'center',
              userSelect: 'none',
              padding: '8px',
              lineHeight: 1.2,
              zIndex: 10,
            }}
          >
            {bubble.label}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Bottom back button */}
      <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 20 }}>
        <button className="clay-btn secondary" onClick={onBack} style={{ padding: '10px 24px', fontSize: '0.95rem' }}>
          ← Back
        </button>
      </div>
    </div>
  )
}
