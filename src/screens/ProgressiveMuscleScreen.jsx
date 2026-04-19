import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'
import { useHaptic } from '../hooks/useHaptic'

const GROUPS = [
  { name: 'Hands', icon: '✋', instruction: 'Clench your fists tightly.', release: 'Open your hands wide and feel the tension melt away.', color: '#B39DDB' },
  { name: 'Arms', icon: '💪', instruction: 'Tighten your biceps — curl your arms towards your shoulders.', release: 'Let your arms drop loose and heavy.', color: '#7DCEA0' },
  { name: 'Shoulders', icon: '🤷', instruction: 'Shrug your shoulders up to your ears.', release: 'Drop them down completely. Feel the warmth spreading.', color: '#6EC6E8' },
  { name: 'Face', icon: '😬', instruction: 'Scrunch your face — squeeze your eyes and clench your jaw.', release: 'Let your face go completely slack. Jaw unclenched, eyes soft.', color: '#D4A87E' },
  { name: 'Stomach', icon: '🧘', instruction: 'Pull your stomach in tightly, hold it firm.', release: 'Release and let your belly expand naturally.', color: '#C4909A' },
  { name: 'Legs', icon: '🦵', instruction: 'Tighten your thighs and calf muscles, point your toes.', release: 'Release and feel your legs become heavy and relaxed.', color: '#8BAF8D' },
]

const TENSE_SECS = 7
const RELEASE_SECS = 10

export default function ProgressiveMuscleScreen({ navigate }) {
  const [step, setStep] = useState(0) // index into GROUPS
  const [phase, setPhase] = useState('intro') // intro | tense | release | done
  const [countdown, setCountdown] = useState(TENSE_SECS)
  const timerRef = useRef(null)
  const { speak } = useVoice({ enabled: true })
  const { pulse } = useHaptic()

  const group = GROUPS[step]

  // Clear timers on unmount
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const startGroup = () => {
    setPhase('tense')
    setCountdown(TENSE_SECS)
    speak(`${group.name}. ${group.instruction}`, { rate: 0.85 })
    pulse(30)
  }

  // Countdown tick
  useEffect(() => {
    if (phase !== 'tense' && phase !== 'release') return
    if (countdown <= 0) {
      if (phase === 'tense') {
        setPhase('release')
        setCountdown(RELEASE_SECS)
        speak(group.release, { rate: 0.8 })
        pulse(20)
      } else {
        // Move to next group or done
        if (step < GROUPS.length - 1) {
          setStep(s => s + 1)
          setPhase('intro')
        } else {
          setPhase('done')
          speak('Wonderful. Your whole body is now relaxed. Take a moment to enjoy this peace.', { rate: 0.8 })
        }
      }
      return
    }
    timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [countdown, phase, step, group, speak, pulse])

  const totalSteps = GROUPS.length
  const progress = ((step + (phase === 'done' ? 1 : 0)) / totalSteps) * 100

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
          <h2 style={{ fontSize: '1.05rem' }}>Progressive Muscle Relaxation</h2>
          <span style={{ color: 'var(--on-surface-var)', fontSize: '0.85rem' }}>{step + (phase === 'done' ? 1 : 0)}/{totalSteps}</span>
        </div>
        <div style={{ height: 6, background: '#1E293B', borderRadius: 3, overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
            style={{ height: '100%', background: group?.color || '#8BAF8D', borderRadius: 3 }}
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
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{ fontSize: '4rem', marginBottom: '20px' }}
            >
              🌙
            </motion.div>
            <h2 style={{ color: '#B39DDB', marginBottom: '12px' }}>Fully Relaxed</h2>
            <p style={{ color: 'var(--on-surface-var)', lineHeight: 1.6, marginBottom: '32px' }}>
              Your muscles have released the tension they were holding. Rest in this feeling.
            </p>
            <button className="clay-btn secondary" onClick={() => navigate('exercises')} style={{ width: '100%' }}>
              ← Back to Exercises
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`${step}-${phase}`}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            style={{ textAlign: 'center', width: '100%', maxWidth: '320px' }}
          >
            {/* Muscle icon */}
            <motion.div
              animate={phase === 'tense'
                ? { scale: [1, 1.12, 1], filter: [`drop-shadow(0 0 12px ${group.color}80)`, `drop-shadow(0 0 28px ${group.color})`, `drop-shadow(0 0 12px ${group.color}80)`] }
                : { scale: [1, 1.05, 1] }
              }
              transition={{ duration: phase === 'tense' ? 1 : 2, repeat: Infinity }}
              style={{ fontSize: '4.5rem', marginBottom: '16px' }}
            >
              {group.icon}
            </motion.div>

            <h3 style={{ color: group.color, fontSize: '1.5rem', marginBottom: '8px' }}>{group.name}</h3>

            {phase === 'intro' && (
              <>
                <p style={{ color: 'var(--on-surface-var)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '32px' }}>
                  {group.instruction}
                </p>
                <motion.button
                  className="clay-btn primary"
                  onClick={startGroup}
                  whileTap={{ scale: 0.95 }}
                  style={{ width: '100%', background: group.color, border: 'none', color: 'var(--on-surface)' }}
                >
                  Tense Now
                </motion.button>
              </>
            )}

            {(phase === 'tense' || phase === 'release') && (
              <>
                <p style={{ color: 'var(--on-surface-var)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '24px' }}>
                  {phase === 'tense' ? group.instruction : group.release}
                </p>

                {/* Countdown ring */}
                <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 20px' }}>
                  <svg width="100" height="100" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#1E293B" strokeWidth="8" />
                    <motion.circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={group.color} strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - countdown / (phase === 'tense' ? TENSE_SECS : RELEASE_SECS)) }}
                      transition={{ duration: 0.5 }}
                    />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '1.6rem', fontWeight: 700, color: group.color }}>{countdown}</span>
                  </div>
                </div>

                <p style={{
                  color: phase === 'tense' ? '#EF9A9A' : '#7DCEA0',
                  fontWeight: 600, fontSize: '1rem', letterSpacing: '0.05em',
                }}>
                  {phase === 'tense' ? 'HOLD TENSION' : 'RELEASING...'}
                </p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
