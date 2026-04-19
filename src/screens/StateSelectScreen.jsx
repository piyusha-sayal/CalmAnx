export default function StateSelectScreen({ navigate }) {
  const states = [
    { id: 'panic', emoji: '😰', label: 'Panic/intense anxiety' },
    { id: 'racing', emoji: '💭', label: 'Racing thoughts' },
    { id: 'social', emoji: '😬', label: 'Social anxiety' },
    { id: 'unsure', emoji: '❓', label: 'Not sure' }
  ]

  const handleSelect = (state) => {
    navigate('reassurance', { selectedState: state.id })
  }

  return (
    <div className="screen screen-center">
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '12px' }}>What's going on?</h2>
        <p className="text-muted">Help me understand what you're experiencing</p>
      </div>

      <div className="options-grid" style={{ maxWidth: '100%', padding: '0 16px' }}>
        {states.map((state) => (
          <button
            key={state.id}
            className="option-btn"
            onClick={() => handleSelect(state)}
          >
            <span className="option-icon">{state.emoji}</span>
            <span className="option-text">{state.label}</span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: '48px', width: '100%', textAlign: 'center', padding: '0 24px' }}>
        <button
          className="clay-btn small"
          onClick={() => navigate('home')}
          style={{ background: 'linear-gradient(145deg, var(--surface-2), var(--border))', color: 'var(--text-muted)', marginTop: '20px' }}
        >
          Skip
        </button>
      </div>
    </div>
  )
}
