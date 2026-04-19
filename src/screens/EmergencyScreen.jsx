import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useVoice } from '../hooks/useVoice'
import { useHaptic } from '../hooks/useHaptic'

// Emergency Calm Mode — full-screen minimal UI, voice + breathing only
// No nav, no choices, no distractions

// Breathing sequence: in(4s) → hold(4s) → out(6s) → rest(2s)
const PHASES = [
  { label: 'Breathe in',  duration: 4000, orbScale: 1.0,  color: '#7DCEA0' },
  { label: 'Hold',        duration: 4000, orbScale: 1.0,  color: '#6EC6E8' },
  { label: 'Breathe out', duration: 6000, orbScale: 0.45, color: '#B39DDB' },
  { label: 'Rest',        duration: 2000, orbScale: 0.45, color: '#475569' },
]

const BASE_VOICE_SCRIPT = [
  "I'm here with you. You're safe.",
  "Let's just breathe together.",
  "In… and out…",
  "You don't have to do anything right now except breathe.",
  "This feeling will pass. It always does.",
  "You are okay.",
]

const ORB_BASE = 180

export default function EmergencyScreen({ navigate }) {
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [scriptIdx, setScriptIdx] = useState(0)
  const [ready, setReady] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const phaseRef = useRef(0)
  const timerRef = useRef(null)
  const scriptTimerRef = useRef(null)

  // Emergency Kit
  const kitPhoto = localStorage.getItem('kit_photo') || null
  const kitVoiceData = localStorage.getItem('kit_voice') || null
  const kitScript = (localStorage.getItem('kit_script') || '').trim()
  const voiceScript = kitScript ? [...BASE_VOICE_SCRIPT, kitScript] : BASE_VOICE_SCRIPT

  const { speak, stop } = useVoice({ enabled: true })
  const { pulse, holdBuzz } = useHaptic()

  const phase = PHASES[phaseIdx]

  // Acquire Wake Lock to keep screen on
  useEffect(() => {
    let wakeLock = null
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(wl => { wakeLock = wl }).catch(() => {})
    }
    return () => { wakeLock?.release() }
  }, [])

  // Initial voice greeting after short delay
  useEffect(() => {
    const t = setTimeout(() => {
      setReady(true)
      speak(voiceScript[0], { rate: 0.72, pitch: 0.95 })
    }, 800)
    return () => clearTimeout(t)
  }, [speak]) // eslint-disable-line react-hooks/exhaustive-deps

  // Track elapsed seconds for panic countdown
  useEffect(() => {
    if (!ready) return
    const interval = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(interval)
  }, [ready])

  // Cycle voice script every ~20s
  useEffect(() => {
    if (!ready) return
    scriptTimerRef.current = setInterval(() => {
      setScriptIdx(i => {
        const next = (i + 1) % voiceScript.length
        speak(voiceScript[next], { rate: 0.72, pitch: 0.95 })
        return next
      })
    }, 20000)
    return () => clearInterval(scriptTimerRef.current)
  }, [ready, speak]) // eslint-disable-line react-hooks/exhaustive-deps

  // Breathing phase timer
  const advancePhase = useCallback(() => {
    setPhaseIdx(prev => {
      const next = (prev + 1) % PHASES.length
      phaseRef.current = next
      const p = PHASES[next]
      if (p.label === 'Breathe in') pulse(30)
      else if (p.label === 'Hold') holdBuzz(80)
      else if (p.label === 'Breathe out') pulse(30)
      return next
    })
  }, [pulse, holdBuzz])

  useEffect(() => {
    if (!ready) return
    timerRef.current = setTimeout(advancePhase, phase.duration)
    return () => clearTimeout(timerRef.current)
  }, [phaseIdx, phase.duration, advancePhase, ready])

  const playVoiceNote = () => {
    if (kitVoiceData) {
      const audio = new Audio(kitVoiceData)
      audio.play().catch(() => {})
    }
  }

  const prevPhase = PHASES[(phaseIdx + PHASES.length - 1) % PHASES.length]

  const handleExit = () => {
    stop()
    navigate('home')
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: '#060A12',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      {/* Subtle exit */}
      <button
        onClick={handleExit}
        style={{
          position: 'absolute', top: 24, right: 24,
          background: 'none', border: 'none',
          color: '#1E293B', fontSize: '1.5rem',
          cursor: 'pointer', transition: 'color 0.3s',
          padding: '8px',
        }}
        onMouseEnter={e => e.target.style.color = '#475569'}
        onMouseLeave={e => e.target.style.color = '#1E293B'}
      >
        ✕
      </button>

      {/* Kit photo — top-left thumbnail */}
      {kitPhoto && (
        <motion.img
          src={kitPhoto}
          alt="calming"
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 0.6 : 0 }}
          transition={{ delay: 2, duration: 1.5 }}
          style={{
            position: 'absolute', top: 24, left: 24,
            width: '64px', height: '64px',
            borderRadius: '14px', objectFit: 'cover',
            border: '1.5px solid rgba(255,255,255,0.1)',
          }}
        />
      )}

      {/* Ambient outer glow */}
      <motion.div
        animate={{ scale: phase.orbScale * 2.2, opacity: 0.12 }}
        initial={{ scale: prevPhase.orbScale * 2.2, opacity: 0.12 }}
        transition={{ duration: phase.duration / 1000, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          width: ORB_BASE, height: ORB_BASE,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${phase.color}, transparent)`,
          filter: 'blur(40px)',
        }}
      />

      {/* Main breathing orb */}
      <motion.div
        animate={{ scale: phase.orbScale }}
        initial={{ scale: prevPhase.orbScale }}
        transition={{ duration: phase.duration / 1000, ease: phaseIdx === 2 ? 'easeIn' : 'easeOut' }}
        style={{
          width: ORB_BASE, height: ORB_BASE,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, ${phase.color}, ${phase.color}77)`,
          boxShadow: `0 0 80px ${phase.color}44, inset 0 -20px 40px rgba(0,0,0,0.3)`,
        }}
      />

      {/* Phase label */}
      <motion.p
        key={phase.label}
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 0.7 : 0 }}
        style={{
          marginTop: '36px',
          fontSize: '1.1rem',
          fontWeight: 600,
          color: phase.color,
          letterSpacing: '0.05em',
        }}
      >
        {phase.label}
      </motion.p>

      {/* Reassurance text */}
      <motion.p
        key={scriptIdx}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 1 }}
        style={{
          marginTop: '48px',
          fontSize: '0.9rem',
          color: '#475569',
          textAlign: 'center',
          maxWidth: '260px',
          lineHeight: 1.6,
          fontStyle: 'italic',
        }}
      >
        {voiceScript[scriptIdx]}
      </motion.p>

      {/* Panic countdown message */}
      {elapsed >= 45 && elapsed < 90 && (
        <motion.p
          key="peak-soon"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 1.5 }}
          style={{
            marginTop: '16px',
            fontSize: '0.82rem',
            color: '#6EC6E8',
            textAlign: 'center',
            maxWidth: '240px',
            lineHeight: 1.6,
          }}
        >
          Anxiety typically peaks in 90 seconds. You're almost through it.
        </motion.p>
      )}
      {elapsed >= 90 && (
        <motion.p
          key="peak-passed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 1.5 }}
          style={{
            marginTop: '16px',
            fontSize: '0.82rem',
            color: '#7DCEA0',
            textAlign: 'center',
            maxWidth: '240px',
            lineHeight: 1.6,
          }}
        >
          You've made it past the peak. Keep breathing slowly. 💚
        </motion.p>
      )}

      {/* Voice note button — shown after 3s if kit has voice */}
      {kitVoiceData && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1.5 }}
          onClick={playVoiceNote}
          style={{
            marginTop: '24px',
            background: 'none',
            border: '1px solid #1E293B',
            borderRadius: '24px',
            color: '#334155',
            padding: '10px 24px',
            fontSize: '0.88rem',
            cursor: 'pointer',
            transition: 'all 0.3s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#475569'; e.currentTarget.style.color = '#94A3B8' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.color = '#334155' }}
        >
          💙 Hear your voice note
        </motion.button>
      )}

      {/* I'm okay button — shown after 30s */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 30, duration: 2 }}
        onClick={handleExit}
        style={{
          position: 'absolute', bottom: 48,
          background: 'none',
          border: '1px solid #1E293B',
          borderRadius: '24px',
          color: '#334155',
          padding: '12px 32px',
          fontSize: '0.95rem',
          cursor: 'pointer',
          transition: 'all 0.3s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#475569'; e.currentTarget.style.color = '#94A3B8' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.color = '#334155' }}
      >
        I'm okay now ✓
      </motion.button>
    </div>
  )
}
