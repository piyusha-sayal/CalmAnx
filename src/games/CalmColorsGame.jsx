import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const PADS = [
  { id: 0, color: '#7B68EE', light: '#A89FF8', label: '✦' },
  { id: 1, color: '#7DCEA0', light: '#A8E8C4', label: '✦' },
  { id: 2, color: '#6EC6E8', light: '#9BDFF6', label: '✦' },
  { id: 3, color: '#F0B8D0', light: '#F8D4E6', label: '✦' },
]

const MAX_ROUNDS = 6

function useSequence() {
  const [sequence, setSequence] = useState([])
  const [showing, setShowing] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const [playerTurn, setPlayerTurn] = useState(false)
  const [playerInput, setPlayerInput] = useState([])
  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState('start') // start | showing | player | correct | wrong | done
  const correctRef = useRef(false)

  const startRound = useCallback((seq) => {
    setPlayerInput([])
    setPlayerTurn(false)
    setShowing(true)
    setPhase('showing')
    let i = 0
    const showNext = () => {
      if (i >= seq.length) {
        setActiveIdx(-1)
        setTimeout(() => { setShowing(false); setPlayerTurn(true); setPhase('player') }, 400)
        return
      }
      setActiveIdx(seq[i])
      setTimeout(() => { setActiveIdx(-1); setTimeout(showNext, 350) }, 700)
      i++
    }
    setTimeout(showNext, 600)
  }, [])

  const begin = useCallback(() => {
    const first = [Math.floor(Math.random() * 4)]
    setSequence(first)
    setRound(1)
    startRound(first)
  }, [startRound])

  const handlePadPress = useCallback((padId) => {
    if (!playerTurn || phase !== 'player') return
    const newInput = [...playerInput, padId]
    setPlayerInput(newInput)
    setActiveIdx(padId)
    setTimeout(() => setActiveIdx(-1), 200)

    const expected = sequence[newInput.length - 1]
    if (padId !== expected) {
      setPhase('wrong')
      return
    }

    if (newInput.length === sequence.length) {
      if (round >= MAX_ROUNDS) { setPhase('done'); return }
      setPhase('correct')
      setTimeout(() => {
        const next = [...sequence, Math.floor(Math.random() * 4)]
        setSequence(next)
        setRound(r => r + 1)
        startRound(next)
      }, 900)
    }
  }, [playerTurn, phase, playerInput, sequence, round, startRound])

  return { activeIdx, phase, round, begin, handlePadPress }
}

export default function CalmColorsGame({ onBack }) {
  const { activeIdx, phase, round, begin, handlePadPress } = useSequence()

  const phaseLabel = {
    start: 'Remember the pattern, then repeat it.',
    showing: 'Watch carefully...',
    player: 'Your turn — tap the pattern!',
    correct: '✓ Perfect!',
    wrong: '✗ That was off — try again',
    done: '',
  }[phase]

  if (phase === 'done') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '20px', padding: '32px', textAlign: 'center' }}
      >
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 0.8 }}
          style={{ fontSize: '4rem' }}
        >
          🌈
        </motion.div>
        <h2 style={{ fontSize: '1.6rem', color: '#7DCEA0' }}>You nailed it!</h2>
        <p style={{ color: '#94A3B8', lineHeight: 1.6 }}>
          You stayed present and focused for all {MAX_ROUNDS} rounds. That's your anxious mind settling down.
        </p>
        <button className="clay-btn" onClick={onBack} style={{ marginTop: '8px' }}>Back to Games</button>
      </motion.div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '24px 20px', gap: '20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <h3 style={{ color: '#E2E8F0', marginBottom: '6px', fontSize: '1.1rem' }}>Calm Colors</h3>
        {phase !== 'start' && (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '10px' }}>
            {Array.from({ length: MAX_ROUNDS }).map((_, i) => (
              <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: i < round - 1 ? '#7DCEA0' : i === round - 1 ? '#6EC6E8' : '#1E293B', transition: 'all 0.4s', boxShadow: i === round - 1 ? '0 0 8px #6EC6E8' : 'none' }} />
            ))}
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ color: phase === 'correct' ? '#7DCEA0' : phase === 'wrong' ? '#F0B8D0' : '#94A3B8', fontSize: '0.9rem', minHeight: '20px' }}
          >
            {phaseLabel}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Color Pads */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', width: '100%', maxWidth: '300px' }}>
        {PADS.map(pad => (
          <motion.button
            key={pad.id}
            onClick={() => handlePadPress(pad.id)}
            animate={{
              scale: activeIdx === pad.id ? 1.08 : 1,
              boxShadow: activeIdx === pad.id
                ? `0 0 40px ${pad.light}, 0 0 80px ${pad.color}66`
                : `0 4px 16px rgba(0,0,0,0.4)`,
            }}
            transition={{ duration: 0.15 }}
            style={{
              height: '120px',
              borderRadius: '24px',
              border: 'none',
              cursor: phase === 'player' ? 'pointer' : 'default',
              background: activeIdx === pad.id
                ? `radial-gradient(circle at 40% 40%, ${pad.light}, ${pad.color})`
                : `radial-gradient(circle at 40% 40%, ${pad.color}66, ${pad.color}33)`,
              outline: `2px solid ${pad.color}66`,
              transition: 'background 0.15s',
              fontSize: '1.5rem',
              color: activeIdx === pad.id ? 'white' : `${pad.color}99`,
            }}
          >
            {pad.label}
          </motion.button>
        ))}
      </div>

      {/* Start / Bottom actions */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', width: '100%' }}>
        {phase === 'start' ? (
          <button className="clay-btn" onClick={begin} style={{ minWidth: '160px' }}>
            Start
          </button>
        ) : phase === 'wrong' ? (
          <button className="clay-btn" onClick={begin} style={{ minWidth: '160px' }}>
            Try Again
          </button>
        ) : null}
        <button className="clay-btn secondary" onClick={onBack} style={{ padding: '14px 22px', fontSize: '0.95rem' }}>
          ← Back
        </button>
      </div>
    </div>
  )
}
