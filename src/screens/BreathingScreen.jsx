import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'
import { useHaptic } from '../hooks/useHaptic'
import { useAmbientSound } from '../hooks/useAmbientSound'

const BREATHING_STYLES = {
  box: {
    name: 'Box Breathing',
    icon: '⬜',
    desc: '4–4–4–2 · Calming & focused',
    bg: '#C6ECC7',
    phases: [
      { label: 'Breathe in',  duration: 4000, scale: 1.0, color: '#7DCEA0', haptic: 'pulse' },
      { label: 'Hold',        duration: 4000, scale: 1.0, color: '#6EC6E8', haptic: 'hold'  },
      { label: 'Breathe out', duration: 4000, scale: 0.0, color: '#B39DDB', haptic: 'pulse' },
      { label: 'Rest',        duration: 2000, scale: 0.0, color: '#94A3B8', haptic: null    },
    ],
  },
  '478': {
    name: '4-7-8 Breathing',
    icon: '🌙',
    desc: '4–7–8 · Deep relaxation',
    bg: '#D4EEFF',
    phases: [
      { label: 'Breathe in',  duration: 4000, scale: 1.0, color: '#7DCEA0', haptic: 'pulse' },
      { label: 'Hold',        duration: 7000, scale: 1.0, color: '#6EC6E8', haptic: 'hold'  },
      { label: 'Breathe out', duration: 8000, scale: 0.0, color: '#B39DDB', haptic: 'pulse' },
    ],
  },
  sigh: {
    name: 'Physiological Sigh',
    icon: '💨',
    desc: '2–1–8 · Fastest stress reset',
    bg: '#FFE8F0',
    phases: [
      { label: 'Breathe in',   duration: 2000, scale: 0.8, color: '#7DCEA0', haptic: 'pulse' },
      { label: 'Top-up sniff', duration: 1000, scale: 1.0, color: '#6EC6E8', haptic: null   },
      { label: 'Long exhale',  duration: 8000, scale: 0.0, color: '#B39DDB', haptic: 'pulse' },
    ],
  },
}

const ORB_MIN = 0.55
const ORB_MAX = 1.0
const phaseScale = p => ORB_MIN + p.scale * (ORB_MAX - ORB_MIN)

export default function BreathingScreen({ navigate, flowMode }) {
  const [breathStyle, setBreathStyle] = useState('box')
  const [styleChosen, setStyleChosen] = useState(() => flowMode != null)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [cycleCount, setCycleCount] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  // Start 30% slower; normalizes to 1.0 after the first full cycle
  const [paceMultiplier, setPaceMultiplier] = useState(1.3)
  const timerRef = useRef(null)
  const { speak } = useVoice({ enabled: true })
  const { pulse, holdBuzz } = useHaptic()
  const { active: soundActive, toggle: toggleSound } = useAmbientSound()
  const spokenPhaseRef = useRef(-1)

  const totalCycles = flowMode === '30s' ? 1 : flowMode === '1min' ? 3 : 4
  const afterDest = (flowMode === '30s' || flowMode === '1min') ? 'calm-complete' : 'grounding'

  const phases = BREATHING_STYLES[breathStyle].phases
  const safeIdx = phaseIdx % phases.length
  const phase = phases[safeIdx]

  const currentDuration = phase.label === 'Rest'
    ? phase.duration
    : Math.round(phase.duration * paceMultiplier)

  useEffect(() => {
    if (cycleCount === 1 && paceMultiplier > 1.0) setPaceMultiplier(1.0)
  }, [cycleCount, paceMultiplier])

  const advancePhase = useCallback(() => {
    setPhaseIdx(prev => {
      const next = (prev + 1) % phases.length
      if (next === 0) setCycleCount(c => c + 1)
      return next
    })
  }, [phases.length])

  useEffect(() => {
    if (!styleChosen) return
    setTimeLeft(Math.ceil(currentDuration / 1000))
    const interval = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000)
    timerRef.current = setTimeout(advancePhase, currentDuration)
    return () => { clearTimeout(timerRef.current); clearInterval(interval) }
  }, [phaseIdx, currentDuration, advancePhase, styleChosen])

  useEffect(() => {
    if (!styleChosen) return
    if (spokenPhaseRef.current === phaseIdx) return
    spokenPhaseRef.current = phaseIdx
    speak(phase.label, { rate: 0.7 })
    if (phase.haptic === 'pulse') pulse()
    else if (phase.haptic === 'hold') holdBuzz()
  }, [phaseIdx, phase, speak, pulse, holdBuzz, styleChosen])

  const prevPhase = phases[(safeIdx + phases.length - 1) % phases.length]
  const fromScale = phaseScale(prevPhase)
  const toScale = phaseScale(phase)
  const transDuration = currentDuration / 1000
  const isComplete = cycleCount >= totalCycles
  const slower = () => setPaceMultiplier(m => Math.min(m + 0.25, 2.0))
  const faster = () => setPaceMultiplier(m => Math.max(m - 0.25, 0.75))

  if (!styleChosen) {
    return (
      <div className="screen screen-content" style={{ padding: '32px 24px' }}>
        <button
          onClick={() => navigate('home')}
          style={{ background: 'none', border: 'none', color: 'var(--on-surface-var)', fontSize: '1.4rem', cursor: 'pointer', marginBottom: '16px', padding: 0 }}
        >
          ←
        </button>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '8px' }}>Breathing style</h2>
          <p className="text-muted">Choose what feels right today</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.entries(BREATHING_STYLES).map(([key, style], i) => (
            <motion.button
              key={key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => { setBreathStyle(key); setStyleChosen(true) }}
              style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '20px', borderRadius: '20px',
                background: style.bg + '55',
                border: `1.5px solid ${style.bg}`,
                cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
              whileTap={{ scale: 0.97 }}
            >
              <span style={{ fontSize: '2rem', lineHeight: 1, flexShrink: 0 }}>{style.icon}</span>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>{style.name}</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{style.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="screen screen-center" style={{ background: 'transparent' }}>
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <h2>Follow the orb</h2>
        <p className="text-muted">Let's slow down your breathing</p>
      </div>

      {/* Animated orb */}
      <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          animate={{ scale: toScale * 1.35, opacity: 0.25 }}
          initial={{ scale: fromScale * 1.35, opacity: 0.25 }}
          transition={{ duration: transDuration, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            width: 180, height: 180,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${phase.color}50, transparent)`,
            filter: 'blur(20px)',
          }}
        />
        <motion.div
          animate={{ scale: toScale }}
          initial={{ scale: fromScale }}
          transition={{ duration: transDuration, ease: phase.scale === 0 ? 'easeIn' : 'easeOut' }}
          style={{
            width: 180, height: 180,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, ${phase.color}, ${phase.color}88)`,
            boxShadow: `0 0 60px ${phase.color}55, inset 0 -20px 40px rgba(0,0,0,0.2)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: 'rgba(255,255,255,0.92)',
            fontFamily: 'Manrope, sans-serif',
            textShadow: '0 2px 8px rgba(0,0,0,0.2)',
            lineHeight: 1,
            pointerEvents: 'none',
            userSelect: 'none',
          }}>
            {timeLeft > 0 ? timeLeft : ''}
          </span>
        </motion.div>
        <svg
          style={{ position: 'absolute', top: 20, left: 20, transform: 'rotate(-90deg)' }}
          width={180} height={180}
        >
          <circle cx={90} cy={90} r={84} fill="none" stroke="#1E293B" strokeWidth={4} />
          <motion.circle
            cx={90} cy={90} r={84}
            fill="none"
            stroke={phase.color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={528}
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: 528 }}
            transition={{ duration: currentDuration / 1000, ease: 'linear' }}
            key={`ring-${phaseIdx}`}
          />
        </svg>
      </div>

      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          style={{ textAlign: 'center', marginTop: '28px' }}
        >
          <p style={{ fontSize: '1.4rem', fontWeight: 700, color: phase.color }}>{phase.label}</p>
          <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '6px' }}>
            Cycle {Math.min(cycleCount + 1, totalCycles)} of {totalCycles}
          </p>
        </motion.div>
      </AnimatePresence>

      {cycleCount === 0 && !isComplete && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '10px' }}
        >
          Starting slow — adjust pace if needed
        </motion.p>
      )}

      {!isComplete && (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
          <button onClick={slower} style={{ padding: '6px 16px', borderRadius: '20px', fontSize: '0.82rem', border: '1.5px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit' }}>
            Slower
          </button>
          <button onClick={faster} style={{ padding: '6px 16px', borderRadius: '20px', fontSize: '0.82rem', border: '1.5px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit' }}>
            Faster
          </button>
          <button
            onClick={() => toggleSound('brown')}
            style={{
              padding: '6px 16px', borderRadius: '20px', fontSize: '0.82rem',
              border: `1.5px solid ${soundActive ? '#7DCEA0' : 'var(--border)'}`,
              background: soundActive ? '#7DCEA020' : 'transparent',
              color: soundActive ? '#7DCEA0' : 'var(--text-muted)',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {soundActive ? '🔊 Rain on' : '🔇 Rain'}
          </button>
        </div>
      )}

      <div style={{ marginTop: 'auto', marginBottom: '32px', textAlign: 'center', width: '100%', padding: '0 24px' }}>
        {isComplete ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p style={{ color: '#7DCEA0', fontWeight: 600, marginBottom: '16px' }}>
              ✨ Well done — your nervous system is calming.
            </p>
            <button className="clay-btn secondary" onClick={() => navigate(afterDest)} style={{ marginBottom: '12px', width: '100%' }}>
              {afterDest === 'calm-complete' ? "I'm feeling calmer" : 'Continue to Grounding'}
            </button>
          </motion.div>
        ) : (
          <>
            <button className="clay-btn secondary" onClick={() => navigate(afterDest)} style={{ marginBottom: '12px', width: '100%' }}>
              Continue
            </button>
            {afterDest === 'grounding' && (
              <button
                className="clay-btn small"
                onClick={() => navigate('grounding')}
                style={{ background: 'linear-gradient(145deg, #5A5A5A, #3A3A3A)' }}
              >
                Need grounding?
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
