import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TOTAL_STEPS = 5

const DISTORTIONS = [
  { id: 'catastrophe',  label: 'Catastrophising',       desc: 'Expecting the worst outcome' },
  { id: 'mindread',     label: 'Mind Reading',           desc: "Assuming others think badly of you" },
  { id: 'allornothing', label: 'All-or-Nothing',         desc: 'Seeing things as black or white' },
  { id: 'overgeneralise', label: 'Overgeneralising',     desc: 'One event = a never-ending pattern' },
  { id: 'emotional',   label: 'Emotional Reasoning',    desc: "I feel it, so it must be true" },
  { id: 'shoulding',   label: 'Should Statements',      desc: "I should / must / have to…" },
  { id: 'personalise', label: 'Personalisation',         desc: "Blaming yourself for things outside your control" },
  { id: 'notsure',     label: "Not sure",               desc: "I'm not sure which one fits" },
]

const AI_AVAILABLE = Boolean(import.meta.env.VITE_OPENAI_API_KEY)

async function getAIReframe({ thought, distortion, evidenceFor, evidenceAgainst, balanced }) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  const prompt = [
    `A person is working through CBT thought challenging. Here is their situation:`,
    `Anxious thought: "${thought}"`,
    distortion ? `Cognitive distortion identified: ${distortion}` : '',
    evidenceFor ? `Evidence FOR the thought: ${evidenceFor}` : '',
    evidenceAgainst ? `Evidence AGAINST the thought: ${evidenceAgainst}` : '',
    `Their attempt at a balanced thought: "${balanced}"`,
    ``,
    `Please respond with ONE short, warm, compassionate reframing of their thought (2-3 sentences). Speak directly to them as "you". Be gentle and realistic — not falsely positive. Focus on what is actually likely and within their control.`,
  ].filter(Boolean).join('\n')

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
      temperature: 0.7,
    }),
  })

  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`)
  const data = await res.json()
  return data.choices[0].message.content.trim()
}

function StepIndicator({ current, total, color = '#6EC6E8' }) {
  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{
          width: i < current ? 24 : 10, height: 10,
          borderRadius: 5,
          background: i < current ? color : i === current ? `${color}80` : '#1E293B',
          transition: 'all 0.4s ease',
        }} />
      ))}
    </div>
  )
}

function FieldError({ msg }) {
  return msg ? <p style={{ color: '#F5B041', marginTop: '8px', fontSize: '0.85rem' }}>{msg}</p> : null
}

const SCHEDULE_OPTIONS = [
  { label: 'This afternoon', value: 'afternoon' },
  { label: 'Tonight', value: 'tonight' },
  { label: 'Tomorrow', value: 'tomorrow' },
  { label: 'Let it go', value: 'dismiss' },
]

export default function OverthinkingScreen({ navigate }) {
  const [step, setStep] = useState(0)
  const [thought, setThought] = useState('')
  const [distortion, setDistortion] = useState(null)
  const [evidenceFor, setEvidenceFor] = useState('')
  const [evidenceAgainst, setEvidenceAgainst] = useState('')
  const [balanced, setBalanced] = useState('')
  const [aiReframe, setAiReframe] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [error, setError] = useState(null)
  const [worryScheduled, setWorryScheduled] = useState(null)

  const next = useCallback((validate) => {
    const err = validate?.()
    if (err) { setError(err); return }
    setError(null)
    setStep(s => s + 1)
  }, [])

  const handleAIReframe = async () => {
    setAiLoading(true)
    setAiError(null)
    try {
      const reframe = await getAIReframe({ thought, distortion, evidenceFor, evidenceAgainst, balanced })
      setAiReframe(reframe)
    } catch {
      setAiError('Could not get AI reframe. Your balanced thought is still valid.')
    } finally {
      setAiLoading(false)
    }
  }

  const stepColor = '#6EC6E8'

  return (
    <div className="screen" style={{ padding: '24px 20px 40px', background: 'transparent', overflowY: 'auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <h2>Untangle Your Thoughts</h2>
        <p style={{ color: '#64748B', fontSize: '0.85rem' }}>CBT thought reframing</p>
      </div>

      <StepIndicator current={step} total={TOTAL_STEPS} color={stepColor} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35 }}
          style={{ maxWidth: '480px', margin: '0 auto' }}
        >

          {/* Step 0 — Capture the thought */}
          {step === 0 && (
            <div className="clay-card">
              <h3 style={{ marginBottom: '8px', color: stepColor }}>What's the anxious thought?</h3>
              <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '16px' }}>
                Write it out exactly as it sounds in your head — don't edit it.
              </p>
              <textarea
                className="clay-textarea"
                placeholder="Write your anxious thought here…"
                value={thought}
                onChange={e => setThought(e.target.value)}
                style={{ minHeight: '100px' }}
              />
              <FieldError msg={error} />
              <button
                className="clay-btn secondary"
                style={{ width: '100%', marginTop: '16px' }}
                onClick={() => next(() => !thought.trim() ? 'Write the thought before continuing' : null)}
              >
                Next →
              </button>
            </div>
          )}

          {/* Step 1 — Identify distortion */}
          {step === 1 && (
            <div className="clay-card">
              <h3 style={{ marginBottom: '8px', color: stepColor }}>Spot the distortion</h3>
              <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '16px' }}>
                Which thinking trap does this thought fall into?
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {DISTORTIONS.map(d => (
                  <button
                    key={d.id}
                    onClick={() => setDistortion(d.label)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '14px',
                      border: `2px solid ${distortion === d.label ? stepColor : '#334155'}`,
                      background: distortion === d.label
                        ? `linear-gradient(145deg, ${stepColor}25, ${stepColor}10)`
                        : '#1E293B',
                      color: distortion === d.label ? stepColor : '#94A3B8',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                  >
                    <span style={{ fontWeight: 600, display: 'block' }}>{d.label}</span>
                    <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>{d.desc}</span>
                  </button>
                ))}
              </div>
              <FieldError msg={error} />
              <button
                className="clay-btn secondary"
                style={{ width: '100%' }}
                onClick={() => next(() => !distortion ? 'Choose a distortion (or "Not sure")' : null)}
              >
                Next →
              </button>
            </div>
          )}

          {/* Step 2 — Evidence */}
          {step === 2 && (
            <div className="clay-card">
              <h3 style={{ marginBottom: '8px', color: stepColor }}>What's the evidence?</h3>

              <div style={{
                padding: '8px 12px', borderRadius: '10px',
                background: '#1E293B', marginBottom: '16px',
                borderLeft: `3px solid #334155`
              }}>
                <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '2px' }}>Your thought:</p>
                <p style={{ color: '#94A3B8', fontSize: '0.9rem', fontStyle: 'italic' }}>"{thought}"</p>
              </div>

              <label style={{ display: 'block', fontWeight: 600, color: '#EF9A9A', marginBottom: '6px', fontSize: '0.9rem' }}>
                Evidence FOR this thought
              </label>
              <textarea
                className="clay-textarea"
                placeholder="What makes you believe it? Facts only, not feelings."
                value={evidenceFor}
                onChange={e => setEvidenceFor(e.target.value)}
                style={{ minHeight: '80px', marginBottom: '16px' }}
              />

              <label style={{ display: 'block', fontWeight: 600, color: '#7DCEA0', marginBottom: '6px', fontSize: '0.9rem' }}>
                Evidence AGAINST this thought
              </label>
              <textarea
                className="clay-textarea"
                placeholder="What contradicts it? Past experiences, facts, other possibilities."
                value={evidenceAgainst}
                onChange={e => setEvidenceAgainst(e.target.value)}
                style={{ minHeight: '80px' }}
              />

              <FieldError msg={error} />
              <button
                className="clay-btn secondary"
                style={{ width: '100%', marginTop: '16px' }}
                onClick={() => next(() =>
                  (!evidenceFor.trim() && !evidenceAgainst.trim())
                    ? 'Add at least one piece of evidence'
                    : null
                )}
              >
                Next →
              </button>
            </div>
          )}

          {/* Step 3 — Write balanced thought */}
          {step === 3 && (
            <div className="clay-card">
              <h3 style={{ marginBottom: '8px', color: stepColor }}>A more balanced thought</h3>
              <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '16px' }}>
                Considering the evidence, write a realistic thought — not forced positivity, just honest.
              </p>
              {evidenceAgainst && (
                <div style={{
                  padding: '8px 12px', borderRadius: '10px',
                  background: '#162032', marginBottom: '14px',
                  borderLeft: '3px solid #7DCEA0'
                }}>
                  <p style={{ fontSize: '0.78rem', color: '#64748B', marginBottom: '2px' }}>Evidence against:</p>
                  <p style={{ color: '#7DCEA0', fontSize: '0.85rem' }}>{evidenceAgainst}</p>
                </div>
              )}
              <textarea
                className="clay-textarea"
                placeholder="Write a realistic, balanced version of the thought…"
                value={balanced}
                onChange={e => setBalanced(e.target.value)}
                style={{ minHeight: '100px' }}
              />
              <FieldError msg={error} />
              <button
                className="clay-btn secondary"
                style={{ width: '100%', marginTop: '16px' }}
                onClick={() => next(() => !balanced.trim() ? 'Write a balanced thought to continue' : null)}
              >
                Next →
              </button>
            </div>
          )}

          {/* Step 4 — Summary + optional AI reframe */}
          {step === 4 && (
            <div>
              <div className="clay-card" style={{ marginBottom: '16px', borderLeft: '3px solid #7DCEA0' }}>
                <p style={{ color: '#7DCEA0', fontWeight: 600, marginBottom: '8px' }}>✅ Your balanced thought</p>
                <p style={{ color: '#E2E8F0', lineHeight: 1.7, fontStyle: 'italic' }}>"{balanced}"</p>
              </div>

              {AI_AVAILABLE && !aiReframe && (
                <button
                  className="clay-btn"
                  style={{
                    width: '100%', marginBottom: '16px',
                    background: 'linear-gradient(145deg, #3B2F5A, #2A1F40)',
                    opacity: aiLoading ? 0.7 : 1,
                  }}
                  onClick={handleAIReframe}
                  disabled={aiLoading}
                >
                  {aiLoading ? '✨ Thinking…' : '✨ Get AI reframe'}
                </button>
              )}

              {aiError && (
                <p style={{ color: '#F5B041', fontSize: '0.85rem', marginBottom: '12px' }}>{aiError}</p>
              )}

              {aiReframe && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="clay-card"
                  style={{ marginBottom: '16px', borderLeft: '3px solid #B39DDB', background: 'linear-gradient(145deg, #2A1F38, #1A1430)' }}
                >
                  <p style={{ color: '#B39DDB', fontWeight: 600, marginBottom: '8px' }}>✨ A compassionate reframe</p>
                  <p style={{ color: '#E2E8F0', lineHeight: 1.7 }}>{aiReframe}</p>
                </motion.div>
              )}

              {!worryScheduled && (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '0.82rem', color: '#94A3B8', marginBottom: '10px', textAlign: 'center' }}>
                    Want to revisit this worry at a set time?
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {SCHEDULE_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          if (opt.value !== 'dismiss') {
                            const schedule = JSON.parse(localStorage.getItem('worrySchedule') || '[]')
                            schedule.push({ thought: thought.slice(0, 80), time: opt.label, date: new Date().toISOString() })
                            localStorage.setItem('worrySchedule', JSON.stringify(schedule))
                          }
                          setWorryScheduled(opt.value)
                        }}
                        style={{
                          padding: '7px 14px', borderRadius: '16px', fontSize: '0.82rem',
                          border: '1.5px solid #334155', background: '#1E293B',
                          color: '#94A3B8', cursor: 'pointer', fontFamily: 'inherit',
                          transition: 'all 0.2s',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {worryScheduled && worryScheduled !== 'dismiss' && (
                <p style={{ color: '#7DCEA0', fontSize: '0.85rem', textAlign: 'center', marginBottom: '12px' }}>
                  ✓ Scheduled for {SCHEDULE_OPTIONS.find(o => o.value === worryScheduled)?.label.toLowerCase()}
                </p>
              )}

              <button
                className="clay-btn secondary"
                style={{ width: '100%' }}
                onClick={() => navigate('calm-complete')}
              >
                I feel clearer now ✓
              </button>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {step < TOTAL_STEPS && (
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <button
            onClick={() => navigate('calm-complete')}
            style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.82rem', cursor: 'pointer' }}
          >
            Skip thought work
          </button>
        </div>
      )}
    </div>
  )
}
