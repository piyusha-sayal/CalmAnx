import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EXPLANATIONS } from '../data/anxietyExplanations'

function SimpleMarkdown({ text }) {
  // Renders **bold** and line breaks
  const parts = text.split(/(\*\*[^*]+\*\*)/)
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>
        }
        return part
      })}
    </span>
  )
}

export default function UnderstandingScreen({ navigate, selectedState }) {
  const [tab, setTab] = useState('what') // 'what' | 'body' | 'symptoms'
  const data = EXPLANATIONS[selectedState] || EXPLANATIONS.unsure

  const tabs = [
    { id: 'what',     label: 'What is this' },
    { id: 'body',     label: 'Your body'    },
    { id: 'symptoms', label: 'Symptoms'     },
  ]

  return (
    <div className="screen" style={{ padding: '24px 20px', background: 'transparent' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ fontSize: '3rem', marginBottom: '8px' }}
        >
          {data.icon}
        </motion.div>
        <h2 style={{ color: data.color, marginBottom: '6px' }}>{data.title}</h2>
        <p style={{ color: '#94A3B8', fontSize: '0.95rem', fontStyle: 'italic' }}>{data.tagline}</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', justifyContent: 'center' }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '8px 14px',
              borderRadius: '20px',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: tab === t.id
                ? `linear-gradient(145deg, ${data.color}40, ${data.color}20)`
                : '#1E293B',
              color: tab === t.id ? data.color : '#64748B',
              borderBottom: tab === t.id ? `2px solid ${data.color}` : '2px solid transparent',
              transition: 'all 0.2s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {/* What tab */}
          {tab === 'what' && (
            <div>
              <div className="clay-card" style={{ marginBottom: '16px', borderLeft: `3px solid ${data.color}` }}>
                <p style={{ lineHeight: 1.75, color: '#E2E8F0' }}>
                  <SimpleMarkdown text={data.what} />
                </p>
              </div>
              <div className="clay-card" style={{
                background: 'linear-gradient(145deg, #1A2E20, #0F1F18)',
                borderLeft: `3px solid #7DCEA0`
              }}>
                <p style={{ color: '#7DCEA0', fontWeight: 600, marginBottom: '6px' }}>⏱ {data.peakTime}</p>
                <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  <SimpleMarkdown text={data.reassurance} />
                </p>
              </div>
            </div>
          )}

          {/* Body tab */}
          {tab === 'body' && (
            <div className="clay-card" style={{ borderLeft: `3px solid ${data.color}` }}>
              <p style={{ fontWeight: 600, color: data.color, marginBottom: '12px' }}>What's happening inside you</p>
              <p style={{ lineHeight: 1.8, color: '#CBD5E1', fontSize: '0.97rem' }}>
                <SimpleMarkdown text={data.bodyStory} />
              </p>
            </div>
          )}

          {/* Symptoms tab */}
          {tab === 'symptoms' && (
            <div>
              <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '14px', textAlign: 'center' }}>
                These are normal anxiety symptoms — not signs of danger.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {data.symptoms.map(s => (
                  <motion.div
                    key={s.label}
                    whileTap={{ scale: 0.96 }}
                    className="clay-card"
                    style={{
                      padding: '14px 12px',
                      textAlign: 'center',
                      background: 'linear-gradient(145deg, #1E293B, #162032)',
                    }}
                  >
                    <div style={{ fontSize: '1.6rem', marginBottom: '6px' }}>{s.icon}</div>
                    <p style={{ fontSize: '0.8rem', color: '#CBD5E1', lineHeight: 1.4 }}>{s.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Actions */}
      <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button className="clay-btn secondary" onClick={() => navigate('overthinking')} style={{ width: '100%' }}>
          Untangle my thoughts →
        </button>
        <button
          onClick={() => navigate('calm-complete')}
          style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.85rem', cursor: 'pointer' }}
        >
          I feel better, finish
        </button>
      </div>
    </div>
  )
}
