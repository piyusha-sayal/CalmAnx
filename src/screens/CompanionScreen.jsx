import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'
import flowData from '../data/companionFlow.json'

function buildStepMap(steps) {
  return steps.reduce((map, step) => {
    map[step.id] = step
    return map
  }, {})
}

const STEP_MAP = buildStepMap(flowData.steps)

function getStep(id) {
  return STEP_MAP[id] || null
}

export default function CompanionScreen({ navigate }) {
  const [currentStepId, setCurrentStepId] = useState(flowData.steps[0].id)
  const [listInputs, setListInputs] = useState(['', '', ''])
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const { speak, stop, isSupported } = useVoice({ enabled: voiceEnabled })
  const spokenRef = useRef(null)

  const step = getStep(currentStepId)

  const goTo = useCallback((nextId) => {
    if (!nextId) {
      stop()
      navigate('calm-complete')
      return
    }
    setListInputs(['', '', ''])
    setCurrentStepId(nextId)
  }, [navigate, stop])

  // Speak step content on entry
  useEffect(() => {
    if (!step || spokenRef.current === step.id) return
    spokenRef.current = step.id

    if (step.voice && voiceEnabled) {
      speak(step.content, { rate: 0.8 })
    }

    // Auto-advance timed steps
    if (step.type === 'timed') {
      const timer = setTimeout(() => goTo(step.next), step.duration)
      return () => clearTimeout(timer)
    }
  }, [step, speak, voiceEnabled, goTo])

  if (!step) return null

  return (
    <div className="screen screen-center" style={{ padding: '24px', background: 'transparent' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '360px', marginBottom: '32px' }}>
        <button
          onClick={() => { stop(); navigate('home') }}
          style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '1.5rem', cursor: 'pointer' }}
        >
          ✕
        </button>
        <span style={{ color: '#64748B', fontSize: '0.85rem' }}>{flowData.title}</span>
        {isSupported && (
          <button
            onClick={() => { setVoiceEnabled(v => !v); if (voiceEnabled) stop() }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '1.2rem', opacity: voiceEnabled ? 1 : 0.4,
              transition: 'opacity 0.2s'
            }}
            title={voiceEnabled ? 'Mute voice' : 'Enable voice'}
          >
            {voiceEnabled ? '🔊' : '🔇'}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.4 }}
          style={{ width: '100%', maxWidth: '360px', textAlign: 'center' }}
        >
          {/* Companion avatar */}
          <motion.div
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(145deg, #4A9DC4, #7B68EE)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 28px',
              fontSize: '2rem',
              boxShadow: '0 0 40px rgba(78,158,212,0.3)',
            }}
          >
            🤍
          </motion.div>

          {/* Message bubble */}
          <div className="clay-card" style={{
            marginBottom: '28px',
            textAlign: 'left',
            background: 'linear-gradient(145deg, #1E293B, #162032)',
            borderLeft: '3px solid #4A9DC4',
          }}>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: '#E2E8F0' }}>
              {step.content}
            </p>
          </div>

          {/* Timed step progress bar */}
          {step.type === 'timed' && (
            <motion.div
              style={{ height: 4, background: '#1E293B', borderRadius: 2, width: '100%', marginBottom: '24px', overflow: 'hidden' }}
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: step.duration / 1000, ease: 'linear' }}
                style={{ height: '100%', background: '#6EC6E8', borderRadius: 2 }}
              />
            </motion.div>
          )}

          {/* Interactive list input */}
          {step.type === 'interactive' && step.inputType === 'list' && (
            <div style={{ marginBottom: '24px' }}>
              {listInputs.slice(0, step.count).map((val, i) => (
                <input
                  key={i}
                  value={val}
                  onChange={e => setListInputs(prev => prev.map((v, idx) => idx === i ? e.target.value : v))}
                  placeholder={`${step.placeholder} ${i + 1}`}
                  style={{
                    display: 'block', width: '100%', marginBottom: '10px',
                    background: '#1E293B', border: '1px solid #334155',
                    borderRadius: '12px', padding: '12px 16px',
                    color: '#E2E8F0', fontSize: '1rem', outline: 'none',
                  }}
                />
              ))}
              <button
                className="clay-btn"
                style={{ width: '100%', marginTop: '8px' }}
                onClick={() => goTo(step.next)}
                disabled={listInputs.slice(0, step.count).some(v => !v.trim())}
              >
                Done ✓
              </button>
            </div>
          )}

          {/* Prompt options */}
          {step.type === 'prompt' && step.options && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {step.options.map(opt => (
                <button
                  key={opt.label}
                  className="clay-btn secondary"
                  style={{ width: '100%' }}
                  onClick={() => goTo(opt.next)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Plain message — tap to continue */}
          {step.type === 'message' && (
            <button
              className="clay-btn"
              style={{ width: '100%' }}
              onClick={() => goTo(step.next)}
            >
              {step.next ? 'Continue →' : 'Finish'}
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
