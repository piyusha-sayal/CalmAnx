import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Scattered anxious blobs (warm chaotic colors)
const BLOBS = [
  { id: 0,  x: -148, y: -110, color: '#EF5350', size: 70,  blur: 28 },
  { id: 1,  x:  132, y: -142, color: '#FF7043', size: 55,  blur: 22 },
  { id: 2,  x:  165, y:   46, color: '#FFCA28', size: 50,  blur: 20 },
  { id: 3,  x:  -62, y:  158, color: '#AB47BC', size: 78,  blur: 31 },
  { id: 4,  x:   54, y:  148, color: '#EC407A', size: 62,  blur: 25 },
  { id: 5,  x: -178, y:   24, color: '#5C6BC0', size: 54,  blur: 21 },
  { id: 6,  x:   14, y: -170, color: '#FF5722', size: 60,  blur: 24 },
  { id: 7,  x: -122, y: -160, color: '#F06292', size: 44,  blur: 17 },
  { id: 8,  x:  160, y:  -62, color: '#FFA726', size: 66,  blur: 26 },
  { id: 9,  x:   92, y:  130, color: '#7E57C2', size: 52,  blur: 21 },
  { id: 10, x:  -90, y:   84, color: '#29B6F6', size: 60,  blur: 24 },
  { id: 11, x:   40, y:  -90, color: '#D4E157', size: 46,  blur: 18 },
]

const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  left: (i * 41 + 11) % 100,
  top: (i * 67 + 23) % 100,
  size: 1 + (i % 3) * 0.7,
  twinkleDuration: 2 + (i % 5) * 0.5,
  delay: (i * 0.09) % 3,
}))

const BG = {
  chaos:  '#12082a',
  spiral: '#091424',
  calm:   '#060e1a',
  reveal: '#060e1a',
}

function blobAnimate(blob, phase) {
  const { id, x, y } = blob
  const d = 18 + (id % 4) * 10

  if (phase === 'chaos') {
    return {
      x: [x, x + d, x - d * 0.7, x + d * 0.4, x - d * 0.25, x],
      y: [y, y - d * 0.6, y + d * 0.9, y - d * 0.35, y + d * 0.5, y],
      scale: [1, 1.12, 0.91, 1.08, 0.96, 1],
      opacity: 1,
    }
  }
  if (phase === 'spiral') {
    const angle = (id / BLOBS.length) * Math.PI * 2
    return { x: Math.cos(angle) * 90, y: Math.sin(angle) * 90, scale: 0.7, opacity: 0.85 }
  }
  return { x: 0, y: 0, scale: 0, opacity: 0 }
}

function blobTransition(id, phase) {
  if (phase === 'chaos') {
    return { duration: 1.6 + (id % 5) * 0.22, repeat: Infinity, ease: 'easeInOut' }
  }
  if (phase === 'spiral') {
    return { duration: 2.2, delay: id * 0.07, ease: [0.4, 0, 0.2, 1] }
  }
  return { duration: 1.6, delay: id * 0.05, ease: 'easeIn' }
}

export default function LandingScreen({ onGetStarted, onSignIn }) {
  const [phase, setPhase] = useState('chaos')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('spiral'), 2800)
    const t2 = setTimeout(() => setPhase('calm'),   5400)
    const t3 = setTimeout(() => setPhase('reveal'),  7600)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [])

  const isCalmish = phase === 'calm' || phase === 'reveal'
  const isReveal  = phase === 'reveal'

  return (
    <motion.div
      initial={{ backgroundColor: BG.chaos }}
      animate={{ backgroundColor: BG[phase] }}
      transition={{ duration: 1.8 }}
      style={{
        minHeight: '100%', width: '100%',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', position: 'relative',
      }}
    >
      {/* Stars — emerge in calm phase */}
      <AnimatePresence>
        {isCalmish && STARS.map(s => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, s.size > 1.4 ? 0.9 : 0.5, s.size > 1.4 ? 0.4 : 0.2, s.size > 1.4 ? 0.9 : 0.5],
              scale: 1,
            }}
            transition={{
              opacity: { duration: s.twinkleDuration, repeat: Infinity, delay: s.delay },
              scale:   { duration: 0.6, delay: s.delay * 0.25 },
            }}
            style={{
              position: 'absolute',
              left: `${s.left}%`, top: `${s.top}%`,
              width: s.size, height: s.size,
              borderRadius: '50%', background: 'white',
              pointerEvents: 'none',
            }}
          />
        ))}
      </AnimatePresence>

      {/* Blob stage — zero-size center anchor */}
      <div style={{ position: 'relative', width: 0, height: 0 }}>

        {/* Anxious blobs */}
        {BLOBS.map(blob => (
          <motion.div
            key={blob.id}
            initial={{ x: blob.x, y: blob.y, opacity: 1, scale: 1 }}
            animate={blobAnimate(blob, phase)}
            transition={blobTransition(blob.id, phase)}
            style={{
              position: 'absolute',
              width: blob.size, height: blob.size,
              borderRadius: '50%',
              background: blob.color,
              filter: `blur(${blob.blur}px)`,
              marginLeft: -blob.size / 2,
              marginTop:  -blob.size / 2,
            }}
          />
        ))}

        {/* Central calm orb */}
        <AnimatePresence>
          {isCalmish && (
            <motion.div
              key="calm-orb"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              style={{ position: 'absolute', left: 0, top: 0, marginLeft: -72, marginTop: -72 }}
            >
              {/* Expanding rings */}
              {[0, 1, 2, 3].map(i => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.8, opacity: 0.45 }}
                  animate={{ scale: 4, opacity: 0 }}
                  transition={{ duration: 4, repeat: Infinity, delay: i * 1.0, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    width: 144, height: 144,
                    borderRadius: '50%',
                    border: '1.5px solid rgba(138,175,141,0.4)',
                  }}
                />
              ))}

              {/* Breathing orb */}
              <motion.div
                animate={{ scale: [1, 1.18, 1], opacity: [0.88, 1, 0.88] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: 144, height: 144, borderRadius: '50%',
                  background: 'radial-gradient(circle at 38% 35%, #B2D8B5, #2E5931)',
                  boxShadow: '0 0 70px rgba(138,175,141,0.65), 0 0 140px rgba(69,102,73,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '3.4rem',
                }}
              >
                🧘
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reveal: name + CTA */}
      <AnimatePresence>
        {isReveal && (
          <motion.div
            key="cta"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{
              position: 'absolute', bottom: 60,
              left: 0, right: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: '14px',
              padding: '0 32px',
            }}
          >
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              style={{
                fontFamily: 'Manrope, sans-serif', fontSize: '2.2rem',
                fontWeight: 800, color: '#ffffff', margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              CalmAnx
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              transition={{ delay: 0.35 }}
              style={{
                color: '#A8D5AB', fontSize: '0.88rem', margin: 0,
                fontFamily: 'Plus Jakarta Sans, sans-serif', textAlign: 'center',
              }}
            >
              From chaos to calm, one breath at a time
            </motion.p>

            <motion.button
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, type: 'spring', stiffness: 220, damping: 16 }}
              onClick={onGetStarted}
              whileTap={{ scale: 0.96 }}
              style={{
                marginTop: '8px', padding: '16px 52px',
                borderRadius: '9999px', border: 'none',
                background: 'linear-gradient(135deg, #456649, #8BAF8D)',
                color: '#ffffff', fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
                boxShadow: '0 12px 36px rgba(69,102,73,0.55)',
              }}
            >
              Begin
            </motion.button>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              transition={{ delay: 0.8 }}
              onClick={onSignIn}
              style={{
                background: 'none', border: 'none',
                color: 'white', fontSize: '0.83rem',
                fontFamily: 'Plus Jakarta Sans, sans-serif', cursor: 'pointer',
              }}
            >
              Already have an account? Sign In
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip — visible during animation */}
      <AnimatePresence>
        {!isReveal && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1.2 }}
            onClick={onGetStarted}
            style={{
              position: 'absolute', top: '24px', right: '24px',
              background: 'none', border: '1px solid rgba(255,255,255,0.25)',
              color: 'white', fontSize: '0.78rem', borderRadius: '9999px',
              padding: '6px 14px', fontFamily: 'Plus Jakarta Sans, sans-serif',
              cursor: 'pointer',
            }}
          >
            Skip
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
