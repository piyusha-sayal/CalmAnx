import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BubblePopGame from '../games/BubblePopGame'
import ZenDrawGame from '../games/ZenDrawGame'
import CalmColorsGame from '../games/CalmColorsGame'

const GAMES = [
  {
    id: 'bubble-pop',
    icon: '🫧',
    title: 'Bubble Pop',
    tagline: 'Release anxious thoughts',
    description: 'Tap the worry bubbles as they float up to release them. Let each thought go.',
    color: '#7B68EE',
    gradient: 'linear-gradient(135deg, #2D2060 0%, #1A1035 100%)',
    border: '#7B68EE44',
  },
  {
    id: 'zen-draw',
    icon: '✍️',
    title: 'Zen Draw',
    tagline: 'Breathe & create',
    description: 'Draw freely on a canvas that slowly fades. Your thoughts pass — so do your marks.',
    color: '#7DCEA0',
    gradient: 'linear-gradient(135deg, #1A3828 0%, #0F2018 100%)',
    border: '#7DCEA044',
  },
  {
    id: 'calm-colors',
    icon: '🌈',
    title: 'Calm Colors',
    tagline: 'Focus your scattered mind',
    description: 'Repeat a gentle color sequence. Simple patterns bring wandering thoughts to heel.',
    color: '#6EC6E8',
    gradient: 'linear-gradient(135deg, #1A2D3C 0%, #0F1C28 100%)',
    border: '#6EC6E844',
  },
]

export default function GamesScreen({ navigate }) {
  const [activeGame, setActiveGame] = useState(null)

  const game = GAMES.find(g => g.id === activeGame)

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <AnimatePresence mode="wait">
        {activeGame ? (
          <motion.div
            key={activeGame}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.28 }}
            style={{ flex: 1, overflow: 'hidden' }}
          >
            {activeGame === 'bubble-pop' && <BubblePopGame onBack={() => setActiveGame(null)} />}
            {activeGame === 'zen-draw'   && <ZenDrawGame   onBack={() => setActiveGame(null)} />}
            {activeGame === 'calm-colors'&& <CalmColorsGame onBack={() => setActiveGame(null)} />}
          </motion.div>
        ) : (
          <motion.div
            key="hub"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}
          >
            {/* Back nav */}
            <button
              onClick={() => navigate('home')}
              style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '0.9rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              ← Home
            </button>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>Micro Games</h2>
            <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '28px' }}>
              Light activities to interrupt a spiral. Pick one and play.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {GAMES.map((g, i) => (
                <motion.button
                  key={g.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                  onClick={() => setActiveGame(g.id)}
                  style={{
                    background: g.gradient,
                    border: `1.5px solid ${g.border}`,
                    borderRadius: '20px',
                    padding: '20px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: `0 4px 24px rgba(0,0,0,0.3), 0 0 0 0 ${g.color}`,
                    transition: 'transform 0.18s, box-shadow 0.18s',
                    width: '100%',
                  }}
                  whileHover={{ scale: 1.02, boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${g.color}33` }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                    <span style={{ fontSize: '2.4rem', lineHeight: 1, flexShrink: 0 }}>{g.icon}</span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                        <h3 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: '700' }}>{g.title}</h3>
                        <span style={{ fontSize: '0.75rem', color: g.color, background: `${g.color}22`, padding: '2px 8px', borderRadius: '20px', fontWeight: '600', whiteSpace: 'nowrap' }}>
                          {g.tagline}
                        </span>
                      </div>
                      <p style={{ color: '#94A3B8', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>{g.description}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            <div
              className="clay-card"
              style={{ marginTop: '28px', textAlign: 'center', background: 'var(--surface-low)', borderLeft: '4px solid #2B7CC1' }}
            >
              <p style={{ color: '#2B7CC1', fontWeight: '600', marginBottom: '6px' }}>💡 Why games help</p>
              <p className="text-sm" style={{ color: '#64748B', lineHeight: 1.6 }}>
                Mild focus tasks redirect your brain from threat-mode to engagement-mode — interrupting the anxiety spiral.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
