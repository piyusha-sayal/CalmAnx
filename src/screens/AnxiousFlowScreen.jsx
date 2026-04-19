import { useEffect, useRef } from 'react'
import { useMachine } from '@xstate/react'
import { motion, AnimatePresence } from 'framer-motion'
import { anxiousMachine } from '../machines/anxiousMachine'
import { useVoice } from '../hooks/useVoice'

const BREATH_PHASE_MS = 4000

const phaseContent = {
  grounding: {
    title: 'You Are Safe',
    instruction: 'Press your feet into the floor.\nFeel the weight of your body.\nYou are here. Right now.',
    icon: '🌿',
    bg: 'linear-gradient(135deg, #C6ECC7, #E8F0EA)',
    accent: '#456649',
    voice: 'Take a breath. Feel your feet on the floor. You are safe right here, right now.',
  },
  breathing: {
    title: 'Breathe With Me',
    instruction: null, // rendered dynamically
    icon: '🫧',
    bg: 'linear-gradient(135deg, #D4EEFF, #E8F4FF)',
    accent: '#2B7CC1',
    voice: null,
  },
  reassurance: {
    title: 'You Did It',
    instruction: "This feeling is temporary.\nIt has passed before — it will pass again.\nYou are stronger than you know.",
    icon: '💙',
    bg: 'linear-gradient(135deg, #E2D3FF, #EDE8F5)',
    accent: '#64597E',
    voice: "You did it. This feeling is temporary. It has passed before, and it will pass again.",
  },
}

const breathPhases = ['Breathe in…', 'Hold…', 'Breathe out…', 'Hold…']
const breathVoices = ['Breathe in', 'Hold', 'Breathe out', 'Hold']

export default function AnxiousFlowScreen({ navigate }) {
  const [state, send] = useMachine(anxiousMachine)
  const { speak, stop } = useVoice({ enabled: true })
  const breathPhaseRef = useRef(0)
  const breathIntervalRef = useRef(null)
  const phaseSpokenRef = useRef(null)

  const currentState = state.value

  // Speak on state entry (once per state)
  useEffect(() => {
    if (phaseSpokenRef.current === currentState) return
    phaseSpokenRef.current = currentState

    const content = phaseContent[currentState]
    if (content?.voice) {
      setTimeout(() => speak(content.voice, { rate: 0.75 }), 300)
    }
  }, [currentState, speak])

  // Breathing phase loop
  useEffect(() => {
    if (currentState !== 'breathing') {
      clearInterval(breathIntervalRef.current)
      return
    }

    breathPhaseRef.current = 0
    speak(breathVoices[0], { rate: 0.7 })

    breathIntervalRef.current = setInterval(() => {
      breathPhaseRef.current = (breathPhaseRef.current + 1) % 4
      speak(breathVoices[breathPhaseRef.current], { rate: 0.7 })

      if (breathPhaseRef.current === 3) {
        send({ type: 'BREATH_CYCLE' })
      }
    }, BREATH_PHASE_MS)

    return () => clearInterval(breathIntervalRef.current)
  }, [currentState, send, speak])

  // Navigate on final state
  useEffect(() => {
    if (state.status === 'done') {
      stop()
      setTimeout(() => navigate('calm-complete'), 800)
    }
  }, [state.status, navigate, stop])

  if (!phaseContent[currentState]) return null

  const { title, icon, bg, accent } = phaseContent[currentState]
  const instruction = currentState === 'breathing'
    ? breathPhases[breathPhaseRef.current % 4]
    : phaseContent[currentState].instruction

  return (
    <div className="screen screen-center" style={{ background: bg, position: 'relative' }}>
      <button
        onClick={() => { stop(); navigate('home') }}
        style={{
          position: 'absolute', top: '20px', left: '20px',
          background: 'none', border: 'none', color: 'var(--on-surface-var)',
          fontSize: '1.5rem', cursor: 'pointer'
        }}
      >
        ✕
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentState}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', padding: '0 24px' }}
        >
          {/* Breathing orb */}
          <motion.div
            animate={currentState === 'breathing'
              ? { scale: [1, 1.5, 1.5, 1, 1], opacity: [0.7, 1, 1, 0.7, 0.7] }
              : { scale: [1, 1.05, 1] }
            }
            transition={{
              duration: currentState === 'breathing' ? BREATH_PHASE_MS / 1000 * 4 : 4,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            style={{
              width: 160, height: 160,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${accent}40, ${accent}15)`,
              border: `3px solid ${accent}60`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 40px',
              fontSize: '3rem',
              boxShadow: `0 0 60px ${accent}30`,
            }}
          >
            {icon}
          </motion.div>

          <h2 style={{ fontSize: '2rem', marginBottom: '20px', color: accent }}>{title}</h2>

          <p style={{
            fontSize: '1.15rem', lineHeight: 1.7, color: 'var(--on-surface-var)',
            whiteSpace: 'pre-line', maxWidth: '300px', margin: '0 auto',
          }}>
            {instruction}
          </p>

          {/* Progress dots */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '48px' }}>
            {['grounding', 'breathing', 'reassurance'].map(s => (
              <div key={s} style={{
                width: 10, height: 10, borderRadius: '50%',
                background: s === currentState ? accent : 'var(--outline-var)',
                transition: 'background 0.4s'
              }} />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
