import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'
import { useHaptic } from '../hooks/useHaptic'

// 5-4-3-2-1 grounding: each sense has a count, icon, color, and prompt
const SENSES = [
  {
    count: 5,
    sense: 'See',
    icon: '👁️',
    color: '#6EC6E8',
    prompt: 'Name 5 things you can see right now.',
    examples: ['a wall', 'the ceiling', 'your hands', 'a door', 'light'],
  },
  {
    count: 4,
    sense: 'Touch',
    icon: '✋',
    color: '#7DCEA0',
    prompt: 'Notice 4 things you can feel or touch.',
    examples: ['the floor', 'your clothes', 'the chair', 'your breath'],
  },
  {
    count: 3,
    sense: 'Hear',
    icon: '👂',
    color: '#B39DDB',
    prompt: 'Listen for 3 sounds around you.',
    examples: ['traffic', 'your heartbeat', 'silence'],
  },
  {
    count: 2,
    sense: 'Smell',
    icon: '👃',
    color: '#F9A825',
    prompt: 'Notice 2 things you can smell — even faint.',
    examples: ['air', 'fabric'],
  },
  {
    count: 1,
    sense: 'Taste',
    icon: '👅',
    color: '#EF9A9A',
    prompt: 'Name 1 taste in your mouth right now.',
    examples: ['nothing', 'water', 'mint'],
  },
]

function SenseStep({ sense, onComplete }) {
  const [tapped, setTapped] = useState(new Set())
  const { speak } = useVoice({ enabled: true })
  const { pulse } = useHaptic()
  const spokenRef = useRef(false)

  useEffect(() => {
    if (!spokenRef.current) {
      spokenRef.current = true
      speak(sense.prompt, { rate: 0.8 })
    }
  }, [sense.prompt, speak])

  const handleTap = (i) => {
    if (tapped.has(i)) return
    const next = new Set(tapped)
    next.add(i)
    setTapped(next)
    pulse(25)
    if (next.size === sense.count) {
      setTimeout(() => onComplete(), 600)
    }
  }

  const remaining = sense.count - tapped.size

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.4 }}
      style={{ textAlign: 'center', width: '100%', maxWidth: '340px' }}
    >
      {/* Sense icon */}
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        style={{
          fontSize: '4rem', marginBottom: '16px',
          filter: `drop-shadow(0 0 16px ${sense.color}80)`,
        }}
      >
        {sense.icon}
      </motion.div>

      <h3 style={{ color: sense.color, fontSize: '1.6rem', marginBottom: '8px' }}>
        {sense.count} things to {sense.sense}
      </h3>
      <p style={{ color: '#94A3B8', fontSize: '0.95rem', marginBottom: '32px', lineHeight: 1.5 }}>
        {sense.prompt}
      </p>

      {/* Tap circles */}
      <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '28px' }}>
        {Array.from({ length: sense.count }, (_, i) => (
          <motion.button
            key={i}
            onClick={() => handleTap(i)}
            whileTap={{ scale: 0.88 }}
            animate={tapped.has(i) ? { scale: [1, 1.2, 1], backgroundColor: sense.color } : {}}
            transition={{ duration: 0.3 }}
            style={{
              width: 56, height: 56, borderRadius: '50%',
              border: `3px solid ${sense.color}`,
              background: tapped.has(i) ? sense.color : 'transparent',
              color: tapped.has(i) ? '#fff' : sense.color,
              fontSize: '1.3rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.3s',
              boxShadow: tapped.has(i) ? `0 0 20px ${sense.color}60` : 'none',
            }}
          >
            {tapped.has(i) ? '✓' : i + 1}
          </motion.button>
        ))}
      </div>

      {remaining > 0 ? (
        <p style={{ color: '#64748B', fontSize: '0.85rem' }}>
          {remaining} more to find
        </p>
      ) : (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ color: sense.color, fontWeight: 600 }}
        >
          ✨ Perfect!
        </motion.p>
      )}
    </motion.div>
  )
}

export default function GroundingScreen({ navigate }) {
  const [senseIdx, setSenseIdx] = useState(0)
  const [done, setDone] = useState(false)
  const { speak } = useVoice({ enabled: true })

  const handleSenseComplete = () => {
    if (senseIdx < SENSES.length - 1) {
      setSenseIdx(i => i + 1)
    } else {
      setDone(true)
      speak('You did it. You are grounded and present. Well done.', { rate: 0.8 })
    }
  }

  const sense = SENSES[senseIdx]
  const progress = ((senseIdx + (done ? 1 : 0)) / SENSES.length) * 100

  return (
    <div className="screen screen-center" style={{ padding: '24px 16px', background: 'transparent' }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: '340px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <button
            onClick={() => navigate('breathing')}
            style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '1.3rem', cursor: 'pointer' }}
          >
            ←
          </button>
          <h2 style={{ fontSize: '1.1rem' }}>5-4-3-2-1 Grounding</h2>
          <span style={{ color: '#64748B', fontSize: '0.85rem' }}>{senseIdx + (done ? 1 : 0)}/{SENSES.length}</span>
        </div>

        {/* Progress bar */}
        <div style={{ height: 6, background: '#1E293B', borderRadius: 3, overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{ height: '100%', background: sense.color, borderRadius: 3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', maxWidth: '320px' }}
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 1, delay: 0.3 }}
              style={{ fontSize: '4rem', marginBottom: '24px' }}
            >
              🌟
            </motion.div>
            <h2 style={{ color: '#7DCEA0', marginBottom: '12px' }}>You're Grounded</h2>
            <p style={{ color: '#94A3B8', lineHeight: 1.6, marginBottom: '32px' }}>
              You brought your awareness fully into the present moment. That took courage.
            </p>
            <button className="clay-btn secondary" onClick={() => navigate('understanding')} style={{ width: '100%' }}>
              Continue →
            </button>
          </motion.div>
        ) : (
          <SenseStep key={senseIdx} sense={sense} onComplete={handleSenseComplete} />
        )}
      </AnimatePresence>

      {!done && (
        <div style={{ marginTop: 'auto', paddingTop: '24px' }}>
          <button
            onClick={() => navigate('understanding')}
            style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            Skip grounding
          </button>
        </div>
      )}
    </div>
  )
}
