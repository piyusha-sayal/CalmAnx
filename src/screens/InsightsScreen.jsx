import { useState, useEffect } from 'react'

const TRIGGER_LABELS = {
  work: '💼 Work',
  social: '👥 Social',
  health: '🩺 Health',
  sleep: '😴 Sleep',
  money: '💰 Money',
  family: '🏠 Family',
  future: '🔮 Future',
  intrusive: '🌀 Intrusive thoughts',
  body: '💓 Physical sensations',
  unknown: '❓ Not sure',
}

function buildLast7Days(checkIns) {
  const now = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (6 - i))
    const key = date.toDateString()
    const dayCheckIns = checkIns.filter(c => new Date(c.date).toDateString() === key)
    const avg = dayCheckIns.length
      ? Math.round(dayCheckIns.reduce((s, c) => s + c.mood, 0) / dayCheckIns.length)
      : null
    return {
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      avg,
      count: dayCheckIns.length,
    }
  })
}

function buildTriggerCounts(checkIns) {
  const counts = {}
  checkIns.forEach(c => {
    (c.triggers || []).forEach(t => {
      counts[t] = (counts[t] || 0) + 1
    })
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
}

function MoodChart({ days }) {
  const max = 10
  const filled = days.filter(d => d.avg !== null)
  const overallAvg = filled.length
    ? (filled.reduce((s, d) => s + d.avg, 0) / filled.length).toFixed(1)
    : null

  return (
    <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600' }}>📈 7-Day Mood</h3>
        {overallAvg && (
          <span style={{ fontSize: '0.85rem', color: 'var(--sage-dark)', fontWeight: '600' }}>
            avg {overallAvg}/10
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '120px', padding: '0 4px' }}>
        {days.map((d, i) => {
          const height = d.avg !== null ? `${(d.avg / max) * 100}%` : '4px'
          const color = d.avg === null
            ? 'var(--border)'
            : d.avg >= 7 ? 'var(--sage)'
            : d.avg >= 4 ? 'var(--yellow)'
            : 'var(--rose)'
          return (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: '4px' }}>
              {d.avg !== null && (
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.avg}</span>
              )}
              <div style={{
                width: '100%',
                height,
                background: color,
                borderRadius: '6px 6px 3px 3px',
                opacity: d.avg !== null ? 1 : 0.3,
                transition: 'height 0.4s ease',
                minHeight: '4px',
              }} title={d.avg !== null ? `${d.label}: ${d.avg}/10` : `${d.label}: no data`} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{d.label.charAt(0)}</span>
            </div>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '14px', justifyContent: 'center' }}>
        {[['var(--sage)', 'Calm (7-10)'], ['var(--yellow)', 'Mixed (4-6)'], ['var(--rose)', 'Anxious (1-3)']].map(([color, label]) => (
          <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: color, display: 'inline-block' }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

function WeeklySummary({ checkIns, days, triggerCounts }) {
  const filled = days.filter(d => d.avg !== null)
  if (filled.length === 0) return null
  const avgMood = (filled.reduce((s, d) => s + d.avg, 0) / filled.length).toFixed(1)
  const topTrigger = triggerCounts[0]
  let trend = null
  if (filled.length >= 3) {
    const mid = Math.floor(filled.length / 2)
    const firstAvg = filled.slice(0, mid).reduce((s, d) => s + d.avg, 0) / mid
    const lastAvg = filled.slice(mid).reduce((s, d) => s + d.avg, 0) / (filled.length - mid)
    if (lastAvg > firstAvg + 0.5) trend = '↑ improving'
    else if (lastAvg < firstAvg - 0.5) trend = '↓ dipping'
    else trend = '→ steady'
  }
  return (
    <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', borderLeft: '4px solid var(--lavender)' }}>
      <h4 style={{ color: 'var(--lavender-dk)', marginBottom: '14px', fontSize: '0.95rem' }}>📋 Week in Review</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--surface-2)' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>avg mood</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)' }}>{avgMood}/10</p>
        </div>
        {topTrigger && (
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--surface-2)' }}>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>top trigger</p>
            <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)' }}>{TRIGGER_LABELS[topTrigger[0]] || topTrigger[0]}</p>
          </div>
        )}
        {trend && (
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--surface-2)', gridColumn: topTrigger ? 'auto' : '1 / -1' }}>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>trend</p>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: trend.startsWith('↑') ? 'var(--sage)' : trend.startsWith('↓') ? 'var(--rose)' : 'var(--text)' }}>{trend}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function TriggerChart({ triggerCounts, total }) {
  if (triggerCounts.length === 0) return null
  const maxCount = triggerCounts[0][1]

  return (
    <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px' }}>
      <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '16px' }}>🎯 Top Triggers</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {triggerCounts.map(([id, count]) => (
          <div key={id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text)' }}>{TRIGGER_LABELS[id] || id}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{count}×</span>
            </div>
            <div style={{ height: '8px', borderRadius: '4px', background: 'var(--surface-2)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${(count / maxCount) * 100}%`,
                background: 'linear-gradient(90deg, var(--sage), var(--sage-dark))',
                borderRadius: '4px',
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatsRow({ checkIns }) {
  const total = checkIns.length
  if (total === 0) return null

  const allMoods = checkIns.map(c => c.mood)
  const avg = (allMoods.reduce((a, b) => a + b, 0) / allMoods.length).toFixed(1)
  const best = Math.max(...allMoods)
  const worst = Math.min(...allMoods)

  // streak: consecutive days with at least one check-in
  const uniqueDays = new Set(checkIns.map(c => new Date(c.date).toDateString()))
  let streak = 0
  const now = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    if (uniqueDays.has(d.toDateString())) streak++
    else break
  }

  const stats = [
    { label: 'Check-ins', value: total, icon: '📝' },
    { label: 'Avg mood', value: `${avg}/10`, icon: '📊' },
    { label: 'Best', value: `${best}/10`, icon: '✨' },
    { label: 'Streak', value: `${streak}d`, icon: '🔥' },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', maxWidth: '420px', margin: '0 auto 20px' }}>
      {stats.map(({ label, value, icon }) => (
        <div key={label} className="clay-card" style={{ padding: '12px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{icon}</div>
          <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text)' }}>{value}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
        </div>
      ))}
    </div>
  )
}

// Maps triggers to recommended tools with screen routes
const TRIGGER_TOOLS = {
  work: [
    { label: '🫁 Box Breathing', screen: 'breathing', why: 'Slows the stress response before or after work pressure' },
    { label: '🧠 Overthinking Reset', screen: 'overthinking', why: 'Breaks work rumination loops' },
  ],
  social: [
    { label: '🤍 Guide Me', screen: 'companion', why: 'Gentle companionship when social anxiety spikes' },
    { label: '🌱 Grounding', screen: 'grounding', why: 'Brings you back to the present before social events' },
  ],
  sleep: [
    { label: '🫁 Breathing Exercise', screen: 'breathing', why: 'Activates parasympathetic system for sleep' },
    { label: '🫧 Quick Calm', screen: 'anxious-flow', why: 'Fast relief when sleep anxiety keeps you awake' },
  ],
  health: [
    { label: '🌱 5-4-3-2-1 Grounding', screen: 'grounding', why: 'Grounds you out of health anxiety spirals' },
    { label: '📖 Learn About Anxiety', screen: 'learn', why: 'Understanding body sensations reduces fear' },
  ],
  intrusive: [
    { label: '🧠 Overthinking Reset', screen: 'overthinking', why: 'CBT tool specifically for unwanted thoughts' },
    { label: '🎮 Bubble Pop', screen: 'games', why: 'Distraction interrupts intrusive thought loops' },
  ],
  body: [
    { label: '🫁 Breathing', screen: 'breathing', why: 'Directly calms physical anxiety symptoms' },
    { label: '🌱 Grounding', screen: 'grounding', why: 'Reconnects you to the body in a safe way' },
  ],
  money: [
    { label: '🧠 Overthinking Reset', screen: 'overthinking', why: 'Challenges catastrophic financial thinking' },
    { label: '🤍 Guide Me', screen: 'companion', why: 'Supportive dialogue when worry feels overwhelming' },
  ],
  family: [
    { label: '🤍 Guide Me', screen: 'companion', why: 'Compassionate space for relationship stress' },
    { label: '🫁 Breathing', screen: 'breathing', why: 'Regulates emotion before difficult conversations' },
  ],
  future: [
    { label: '🧠 Overthinking Reset', screen: 'overthinking', why: 'Challenges future-focused catastrophising' },
    { label: '🌱 Grounding', screen: 'grounding', why: 'Returns focus from future to present moment' },
  ],
  unknown: [
    { label: '🫧 Quick Calm', screen: 'anxious-flow', why: 'Fast all-purpose relief when cause is unclear' },
    { label: '🤍 Guide Me', screen: 'companion', why: 'Guided conversation to help identify the cause' },
  ],
}

function detectTimeOfDay(checkIns) {
  const buckets = { morning: [], afternoon: [], evening: [], night: [] }
  checkIns.forEach(c => {
    const h = new Date(c.date).getHours()
    if (h >= 5 && h < 12) buckets.morning.push(c.mood)
    else if (h >= 12 && h < 17) buckets.afternoon.push(c.mood)
    else if (h >= 17 && h < 21) buckets.evening.push(c.mood)
    else buckets.night.push(c.mood)
  })
  const avgs = Object.entries(buckets)
    .filter(([, moods]) => moods.length > 0)
    .map(([period, moods]) => ({
      period,
      avg: moods.reduce((a, b) => a + b, 0) / moods.length,
      count: moods.length,
    }))
    .sort((a, b) => a.avg - b.avg)
  return avgs
}

const PERIOD_LABELS = {
  morning: '🌅 Morning (5am–noon)',
  afternoon: '☀️ Afternoon (noon–5pm)',
  evening: '🌆 Evening (5pm–9pm)',
  night: '🌙 Night (9pm–5am)',
}

function SmartPatternDetection({ checkIns, navigate }) {
  if (checkIns.length < 3) {
    return (
      <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', borderLeft: '4px solid var(--lavender)' }}>
        <h4 style={{ color: 'var(--lavender-dk)', marginBottom: '8px', fontSize: '0.95rem' }}>🤖 Smart Patterns</h4>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
          Log at least 3 check-ins to unlock personalized trigger detection and tool recommendations.
        </p>
      </div>
    )
  }

  // Find worst trigger (lowest avg mood when present)
  const triggerMoodMap = {}
  checkIns.forEach(c => {
    (c.triggers || []).forEach(t => {
      if (!triggerMoodMap[t]) triggerMoodMap[t] = []
      triggerMoodMap[t].push(c.mood)
    })
  })

  const rankedTriggers = Object.entries(triggerMoodMap)
    .map(([id, moods]) => ({
      id,
      avgMood: moods.reduce((a, b) => a + b, 0) / moods.length,
      count: moods.length,
    }))
    .sort((a, b) => a.avgMood - b.avgMood) // lowest mood first = worst trigger

  const primaryTrigger = rankedTriggers[0]
  const timePatterns = detectTimeOfDay(checkIns)
  const hardestTime = timePatterns[0]

  const recommendations = primaryTrigger
    ? (TRIGGER_TOOLS[primaryTrigger.id] || TRIGGER_TOOLS.unknown)
    : TRIGGER_TOOLS.unknown

  return (
    <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', borderLeft: '4px solid var(--lavender)' }}>
      <h4 style={{ color: 'var(--lavender-dk)', marginBottom: '16px', fontSize: '0.95rem' }}>🤖 Smart Pattern Detection</h4>

      {primaryTrigger && (
        <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '10px', background: 'rgba(168,155,196,0.1)', border: '1px solid rgba(168,155,196,0.2)' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--lavender-dk)', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Primary trigger detected
          </p>
          <p style={{ fontSize: '0.95rem', color: 'var(--text)', fontWeight: '600' }}>
            {TRIGGER_LABELS[primaryTrigger.id] || primaryTrigger.id}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Avg mood {primaryTrigger.avgMood.toFixed(1)}/10 when present · logged {primaryTrigger.count}×
          </p>
        </div>
      )}

      {hardestTime && hardestTime.avg < 6 && (
        <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '10px', background: 'rgba(168,155,196,0.1)', border: '1px solid rgba(168,155,196,0.2)' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--lavender-dk)', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Hardest time of day
          </p>
          <p style={{ fontSize: '0.95rem', color: 'var(--text)', fontWeight: '600' }}>
            {PERIOD_LABELS[hardestTime.period]}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Avg mood {hardestTime.avg.toFixed(1)}/10 during this period
          </p>
        </div>
      )}

      <p style={{ fontSize: '0.78rem', color: 'var(--lavender-dk)', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Recommended for you
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {recommendations.map(({ label, screen, why }) => (
          <button
            key={screen}
            onClick={() => navigate(screen)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid rgba(168,155,196,0.3)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              textAlign: 'left',
              gap: '2px',
            }}
          >
            <span style={{ fontSize: '0.9rem', color: 'var(--text)', fontWeight: '600' }}>{label}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{why}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function AutoInsight({ checkIns, days }) {
  if (checkIns.length === 0) {
    return (
      <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', borderLeft: '4px solid var(--sage)' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          💡 Start logging check-ins to see personalized patterns and insights here.
        </p>
      </div>
    )
  }

  const insights = []
  const allMoods = checkIns.map(c => c.mood)
  const avg = allMoods.reduce((a, b) => a + b, 0) / allMoods.length

  if (avg >= 7) insights.push("You're managing anxiety well overall. Your mood trends positive.")
  else if (avg >= 5) insights.push("You're in a mixed period. Good days are happening — build on them.")
  else insights.push("You're going through a tough stretch. Each check-in is an act of courage.")

  // Trend: compare last 3 vs first 3 days
  const filled = days.filter(d => d.avg !== null)
  if (filled.length >= 4) {
    const mid = Math.floor(filled.length / 2)
    const firstHalf = filled.slice(0, mid).reduce((s, d) => s + d.avg, 0) / mid
    const secondHalf = filled.slice(mid).reduce((s, d) => s + d.avg, 0) / (filled.length - mid)
    if (secondHalf > firstHalf + 0.5) insights.push("Your mood is trending upward this week.")
    else if (secondHalf < firstHalf - 0.5) insights.push("Your mood has dipped recently. Consider a breathing session.")
  }

  return (
    <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', borderLeft: '4px solid var(--sage)', background: 'rgba(139,175,141,0.07)' }}>
      <h4 style={{ marginBottom: '10px', color: 'var(--sage-dark)', fontSize: '0.95rem' }}>💡 Patterns</h4>
      {insights.map((text, i) => (
        <p key={i} style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: '1.6', marginBottom: i < insights.length - 1 ? '8px' : 0 }}>
          {text}
        </p>
      ))}
    </div>
  )
}

export default function InsightsScreen({ navigate }) {
  const [checkIns, setCheckIns] = useState([])
  const [days, setDays] = useState([])
  const [triggerCounts, setTriggerCounts] = useState([])

  useEffect(() => {
    const raw = JSON.parse(localStorage.getItem('checkIns') || '[]')
    const sorted = [...raw].sort((a, b) => new Date(a.date) - new Date(b.date))
    setCheckIns(sorted)
    setDays(buildLast7Days(sorted))
    setTriggerCounts(buildTriggerCounts(sorted))
  }, [])

  return (
    <div className="screen screen-content">
      <div style={{ textAlign: 'center', marginBottom: '24px', padding: '0 24px' }}>
        <h2 style={{ marginBottom: '6px' }}>Your Insights</h2>
        <p className="text-muted">Mood patterns & trigger trends</p>
      </div>

      <StatsRow checkIns={checkIns} />
      <MoodChart days={days} />
      <WeeklySummary checkIns={checkIns} days={days} triggerCounts={triggerCounts} />
      <TriggerChart triggerCounts={triggerCounts} total={checkIns.length} />
      <SmartPatternDetection checkIns={checkIns} navigate={navigate} />
      <AutoInsight checkIns={checkIns} days={days} />

      <div className="clay-card" style={{ maxWidth: '420px', margin: '0 auto 20px', background: 'rgba(139,175,141,0.1)', border: '1px solid rgba(139,175,141,0.25)' }}>
        <h4 style={{ color: 'var(--sage-dark)', marginBottom: '8px' }}>🌱 Growth</h4>
        <p style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: '1.6' }}>
          Every check-in is self-awareness in action. Patterns you notice today become the tools you use tomorrow.
        </p>
      </div>

      <div style={{ height: '20px' }} />
    </div>
  )
}
