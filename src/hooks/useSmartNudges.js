const TRIGGER_LABELS = {
  work: 'work stress',
  social: 'social situations',
  health: 'health worries',
  sleep: 'sleep issues',
  money: 'financial stress',
  family: 'family tension',
  future: 'future worries',
  intrusive: 'intrusive thoughts',
  body: 'physical sensations',
  unknown: 'anxiety',
}

const TRIGGER_SCREENS = {
  work: 'breathing',
  social: 'grounding',
  health: 'grounding',
  sleep: 'breathing',
  money: 'overthinking',
  family: 'companion',
  future: 'overthinking',
  intrusive: 'overthinking',
  body: 'breathing',
  unknown: 'anxious-flow',
}

function getHourBucket(h) {
  if (h >= 5 && h < 12) return 'morning'
  if (h >= 12 && h < 17) return 'afternoon'
  if (h >= 17 && h < 21) return 'evening'
  return 'night'
}

export function computeNudges(checkIns) {
  const nudges = []
  const now = new Date()
  const hour = now.getHours()
  const currentBucket = getHourBucket(hour)

  const dismissed = JSON.parse(localStorage.getItem('dismissedNudges') || '{}')
  const isDismissed = (key) => {
    const ts = dismissed[key]
    if (!ts) return false
    // Re-show after 24h
    return Date.now() - ts < 24 * 60 * 60 * 1000
  }

  if (checkIns.length === 0) {
    if (!isDismissed('first-checkin')) {
      nudges.push({
        key: 'first-checkin',
        icon: '📊',
        text: 'Log your first mood check-in to start tracking your patterns.',
        action: { label: 'Check in now', screen: 'check-in' },
        color: '#4EADA0',
      })
    }
    return nudges
  }

  const sorted = [...checkIns].sort((a, b) => new Date(b.date) - new Date(a.date))
  const latest = sorted[0]
  const latestDate = new Date(latest.date)
  const hoursSinceLast = (now - latestDate) / (1000 * 60 * 60)

  // Nudge: overdue check-in
  if (hoursSinceLast > 24 && !isDismissed('overdue')) {
    const days = Math.floor(hoursSinceLast / 24)
    nudges.push({
      key: 'overdue',
      icon: '⏰',
      text: days === 1
        ? "It's been a day since your last check-in. How are you doing?"
        : `It's been ${days} days since your last check-in. Take a moment to check in.`,
      action: { label: 'Check in', screen: 'check-in' },
      color: '#F6C90E',
    })
  }

  // Nudge: streak at risk (no check-in today)
  const todayStr = now.toDateString()
  const checkedInToday = sorted.some(c => new Date(c.date).toDateString() === todayStr)
  if (!checkedInToday && hour >= 20 && !isDismissed('streak-risk')) {
    nudges.push({
      key: 'streak-risk',
      icon: '🔥',
      text: "Don't break your streak — log a quick check-in before bed.",
      action: { label: 'Quick check-in', screen: 'check-in' },
      color: '#E07070',
    })
  }

  // Nudge: mood trending down (last 3 vs prior 3)
  if (sorted.length >= 6 && !isDismissed('mood-dip')) {
    const recent = sorted.slice(0, 3).map(c => c.mood)
    const prior = sorted.slice(3, 6).map(c => c.mood)
    const recentAvg = recent.reduce((a, b) => a + b, 0) / 3
    const priorAvg = prior.reduce((a, b) => a + b, 0) / 3
    if (recentAvg < priorAvg - 1) {
      nudges.push({
        key: 'mood-dip',
        icon: '📉',
        text: "Your mood has been lower recently. A short breathing session can help reset.",
        action: { label: 'Try breathing', screen: 'breathing' },
        color: '#A78BFA',
      })
    }
  }

  // Nudge: time-of-day pattern (hardest hour bucket)
  if (checkIns.length >= 5 && !isDismissed(`time-${currentBucket}`)) {
    const bucketCheckIns = checkIns.filter(c => getHourBucket(new Date(c.date).getHours()) === currentBucket)
    if (bucketCheckIns.length >= 2) {
      const bucketAvg = bucketCheckIns.reduce((s, c) => s + c.mood, 0) / bucketCheckIns.length
      if (bucketAvg < 5) {
        const bucketName = { morning: 'mornings', afternoon: 'afternoons', evening: 'evenings', night: 'nights' }[currentBucket]
        nudges.push({
          key: `time-${currentBucket}`,
          icon: '🕐',
          text: `Your data shows ${bucketName} tend to be harder for you. A grounding exercise might help.`,
          action: { label: 'Ground yourself', screen: 'grounding' },
          color: '#4EADA0',
        })
      }
    }
  }

  // Nudge: top trigger recommendation
  if (checkIns.length >= 3 && !isDismissed('trigger-tip')) {
    const triggerCounts = {}
    checkIns.forEach(c => {
      (c.triggers || []).forEach(t => { triggerCounts[t] = (triggerCounts[t] || 0) + 1 })
    })
    const topTrigger = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1])[0]
    if (topTrigger) {
      const [triggerId] = topTrigger
      nudges.push({
        key: 'trigger-tip',
        icon: '🎯',
        text: `${TRIGGER_LABELS[triggerId] || 'Anxiety'} is your most logged trigger. Here's a tool that helps.`,
        action: { label: 'Try it now', screen: TRIGGER_SCREENS[triggerId] || 'anxious-flow' },
        color: '#7B68EE',
      })
    }
  }

  // Return only top nudge (avoid overwhelming)
  return nudges.slice(0, 1)
}

export function dismissNudge(key) {
  const dismissed = JSON.parse(localStorage.getItem('dismissedNudges') || '{}')
  dismissed[key] = Date.now()
  localStorage.setItem('dismissedNudges', JSON.stringify(dismissed))
}
