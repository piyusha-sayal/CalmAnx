import { motion } from 'framer-motion'

const EXERCISES = [
  {
    id: 'breathing',
    icon: '🫧',
    title: 'Box Breathing',
    desc: '4-4-4-2 breath cycle to calm your nervous system',
    color: '#7DCEA0',
    duration: '3–5 min',
  },
  {
    id: 'grounding',
    icon: '🌿',
    title: '5-4-3-2-1 Grounding',
    desc: 'Use your senses to anchor yourself to the present',
    color: '#6EC6E8',
    duration: '5 min',
  },
  {
    id: 'muscle-relax',
    icon: '💪',
    title: 'Muscle Relaxation',
    desc: 'Tense and release each muscle group to release tension',
    color: '#B39DDB',
    duration: '8 min',
  },
  {
    id: 'body-scan',
    icon: '🧘',
    title: 'Body Scan',
    desc: 'Mindful awareness of each part of your body',
    color: '#D4A87E',
    duration: '6 min',
  },
]

export default function ExercisesScreen({ navigate }) {
  return (
    <div className="screen" style={{ padding: '24px 16px', background: 'transparent', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <button
          onClick={() => navigate('home')}
          style={{ background: 'none', border: 'none', color: 'var(--on-surface-var)', fontSize: '1.3rem', cursor: 'pointer' }}
        >
          ←
        </button>
        <div>
          <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Exercises</h2>
          <p style={{ color: 'var(--on-surface-var)', fontSize: '0.82rem', margin: 0 }}>Choose a calming practice</p>
        </div>
      </div>

      {/* Exercise cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {EXERCISES.map((ex, i) => (
          <motion.button
            key={ex.id}
            onClick={() => navigate(ex.id)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.07 * i, duration: 0.28 }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              background: 'var(--surface-lowest)', border: `1px solid ${ex.color}30`,
              borderRadius: '16px', padding: '16px',
              cursor: 'pointer', textAlign: 'left', width: '100%',
            }}
          >
            <div style={{
              width: 52, height: 52, borderRadius: '14px',
              background: `${ex.color}20`, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', flexShrink: 0,
              border: `1px solid ${ex.color}40`,
            }}>
              {ex.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--on-surface)' }}>{ex.title}</span>
                <span style={{ fontSize: '0.75rem', color: ex.color, background: `${ex.color}15`, padding: '2px 8px', borderRadius: '10px' }}>
                  {ex.duration}
                </span>
              </div>
              <p style={{ color: 'var(--on-surface-var)', fontSize: '0.82rem', margin: '4px 0 0', lineHeight: 1.4 }}>{ex.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
