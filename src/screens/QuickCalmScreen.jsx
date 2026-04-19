import { motion } from 'framer-motion'

const OPTIONS = [
  {
    icon: '⚡',
    label: '30-second reset',
    desc: 'One breath cycle — instant calm',
    mode: '30s',
    bg: '#C6ECC7',
    accent: '#456649',
  },
  {
    icon: '🫁',
    label: '1-minute breathing',
    desc: 'Three calming breath cycles',
    mode: '1min',
    bg: '#D4EEFF',
    accent: '#2B7CC1',
  },
  {
    icon: '🌿',
    label: '2-minute full flow',
    desc: 'Grounding + breathing + reassurance',
    mode: '2min',
    bg: '#E2D3FF',
    accent: '#64597E',
  },
]

export default function QuickCalmScreen({ navigate }) {
  const handleSelect = (option) => {
    if (option.mode === '2min') {
      navigate('anxious-flow')
    } else {
      navigate('breathing', { flowMode: option.mode })
    }
  }

  return (
    <div className="screen screen-content" style={{ padding: '32px 24px' }}>
      <button
        onClick={() => navigate('home')}
        style={{
          background: 'none', border: 'none',
          color: 'var(--on-surface-var)', fontSize: '1.4rem',
          cursor: 'pointer', marginBottom: '16px', padding: 0,
        }}
      >
        ←
      </button>

      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '8px' }}>How much time?</h2>
        <p className="text-muted">Pick what fits right now</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {OPTIONS.map((opt, i) => (
          <motion.button
            key={opt.mode}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => handleSelect(opt)}
            style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              padding: '20px 20px', borderRadius: '20px',
              background: opt.bg + '55',
              border: `1.5px solid ${opt.bg}`,
              cursor: 'pointer', textAlign: 'left', width: '100%',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            whileTap={{ scale: 0.97 }}
          >
            <span style={{ fontSize: '2.2rem', lineHeight: 1, flexShrink: 0 }}>{opt.icon}</span>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem', color: opt.accent }}>{opt.label}</p>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{opt.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
