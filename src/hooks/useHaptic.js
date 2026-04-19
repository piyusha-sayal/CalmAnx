import { useCallback } from 'react'

// Web Vibration API haptic feedback hook
// Falls back silently on unsupported browsers/desktop
const isSupported = typeof navigator !== 'undefined' && 'vibrate' in navigator

export function useHaptic() {
  // Soft single pulse — inhale start / exhale start
  const pulse = useCallback((ms = 30) => {
    if (!isSupported) return
    navigator.vibrate(ms)
  }, [])

  // Double tap — phase transition
  const doublePulse = useCallback(() => {
    if (!isSupported) return
    navigator.vibrate([20, 60, 20])
  }, [])

  // Long gentle buzz — hold phase
  const holdBuzz = useCallback((ms = 80) => {
    if (!isSupported) return
    navigator.vibrate(ms)
  }, [])

  return { pulse, doublePulse, holdBuzz, isSupported }
}
