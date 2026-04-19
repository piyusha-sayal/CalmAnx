import { useState } from 'react'

const TRIGGERS = [
  { id: 'work',      label: '💼 Work' },
  { id: 'social',    label: '👥 Social' },
  { id: 'health',    label: '🩺 Health' },
  { id: 'sleep',     label: '😴 Sleep' },
  { id: 'money',     label: '💰 Money' },
  { id: 'family',    label: '🏠 Family' },
  { id: 'future',    label: '🔮 Future' },
  { id: 'intrusive', label: '🌀 Intrusive' },
  { id: 'body',      label: '💓 Physical' },
  { id: 'unknown',   label: '❓ Not sure' },
]

const MOOD_LABELS = {
  1: ['😢', 'Very anxious'],
  2: ['😟', 'Quite anxious'],
  3: ['😰', 'Moderately anxious'],
  4: ['😐', 'Somewhat anxious'],
  5: ['😌', 'Neutral'],
  6: ['🙂', 'Somewhat calm'],
  7: ['😊', 'Quite calm'],
  8: ['😄', 'Very calm'],
  9: ['😌', 'Very calm'],
  10: ['🥰', 'Completely calm'],
}

const HABIT_ROWS = [
  { key: 'sleep',    label: '😴 Sleep quality', opts: [{ label: 'Good', val: 'good' }, { label: 'Poor', val: 'poor' }] },
  { key: 'caffeine', label: '☕ Caffeine today',  opts: [{ label: 'Yes',  val: 'yes'  }, { label: 'No',   val: 'no'   }] },
  { key: 'exercise', label: '🏃 Exercise today',  opts: [{ label: 'Yes',  val: 'yes'  }, { label: 'No',   val: 'no'   }] },
]

export default function CheckInScreen({ navigate }) {
  const [mood, setMood] = useState(5)
  const [selectedTriggers, setSelectedTriggers] = useState([])
  const [note, setNote] = useState('')
  const [habits, setHabits] = useState({ sleep: null, caffeine: null, exercise: null })
  const [saved, setSaved] = useState(false)

  const setHabit = (key, val) =>
    setHabits(prev => ({ ...prev, [key]: prev[key] === val ? null : val }))

  const toggleTrigger = (id) => {
    setSelectedTriggers(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    )
  }

  const handleSave = () => {
    const checkIns = JSON.parse(localStorage.getItem('checkIns') || '[]')
    checkIns.push({
      id: Date.now(),
      date: new Date().toISOString(),
      mood: parseInt(mood),
      triggers: selectedTriggers,
      note: note.trim(),
      habits,
    })
    localStorage.setItem('checkIns', JSON.stringify(checkIns))
    setSaved(true)
    setTimeout(() => navigate('home'), 1500)
  }

  if (saved) {
    return (
      <div className="screen screen-center">
        <div className="checkin-saved">
          <span className="checkin-saved-icon">✓</span>
          <p className="text-muted">Check-in saved</p>
        </div>
      </div>
    )
  }

  const [moodEmoji, moodText] = MOOD_LABELS[mood]

  return (
    <div className="checkin-screen">
      {/* Header */}
      <div className="checkin-header">
        <h2 className="checkin-title">How are you feeling?</h2>
        <p className="checkin-subtitle">Take a moment to check in</p>
      </div>

      {/* Mood */}
      <section className="checkin-section">
        <div className="checkin-card">
          <div className="checkin-mood-display">
            <span className="checkin-mood-emoji">{moodEmoji}</span>
            <span className="checkin-mood-text">{moodText}</span>
          </div>
          <div className="slider-container">
            <input
              type="range"
              min="1"
              max="10"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="slider"
              aria-label="Mood level"
            />
          </div>
          <div className="slider-labels">
            <span>😢</span>
            <span>😌</span>
            <span>🥰</span>
          </div>
        </div>
      </section>

      {/* Triggers */}
      <section className="checkin-section">
        <div className="checkin-section-label">
          What triggered this?
          <span className="checkin-optional">optional</span>
        </div>
        <div className="checkin-chips">
          {TRIGGERS.map(({ id, label }) => {
            const active = selectedTriggers.includes(id)
            return (
              <button
                key={id}
                onClick={() => toggleTrigger(id)}
                className={`checkin-chip${active ? ' checkin-chip--active' : ''}`}
                aria-pressed={active}
              >
                {label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Notes */}
      <section className="checkin-section">
        <div className="checkin-section-label">
          Notes
          <span className="checkin-optional">optional</span>
        </div>
        <textarea
          className="clay-textarea checkin-textarea"
          placeholder="Anything on your mind right now…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          aria-label="Additional notes"
        />
      </section>

      {/* Habits */}
      <section className="checkin-section">
        <div className="checkin-section-label">
          Today's habits
          <span className="checkin-optional">optional</span>
        </div>
        <div className="habit-list">
          {HABIT_ROWS.map(({ key, label, opts }) => (
            <div key={key} className="habit-row">
              <span className="habit-label">{label}</span>
              <div className="habit-pills">
                {opts.map(({ label: optLabel, val }) => (
                  <button
                    key={val}
                    onClick={() => setHabit(key, val)}
                    className={`habit-pill${habits[key] === val ? ' habit-pill--active' : ''}`}
                  >
                    {optLabel}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="checkin-actions">
        <button className="checkin-save-btn" onClick={handleSave}>
          Save check-in
        </button>
        <button className="checkin-cancel-btn" onClick={() => navigate('home')}>
          Cancel
        </button>
      </div>
    </div>
  )
}
