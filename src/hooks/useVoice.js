import { useRef, useCallback, useEffect } from 'react'

// Web Speech API (SpeechSynthesis) voice hook
// Picks the softest available female/neutral voice
function pickVoice(voices) {
  const preferred = ['Samantha', 'Karen', 'Tessa', 'Moira', 'Fiona', 'Google UK English Female', 'Microsoft Zira']
  for (const name of preferred) {
    const match = voices.find(v => v.name.includes(name))
    if (match) return match
  }
  // Fallback: first female voice, or first English voice
  return voices.find(v => /female/i.test(v.name))
    || voices.find(v => /en[-_]/i.test(v.lang))
    || voices[0]
    || null
}

export function useVoice({ enabled = true } = {}) {
  const synthRef = useRef(typeof window !== 'undefined' ? window.speechSynthesis : null)
  const voiceRef = useRef(null)
  const enabledRef = useRef(enabled)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  // Load voices (async on Chrome)
  useEffect(() => {
    const synth = synthRef.current
    if (!synth) return

    const loadVoices = () => {
      const voices = synth.getVoices()
      if (voices.length > 0) voiceRef.current = pickVoice(voices)
    }

    loadVoices()
    synth.addEventListener('voiceschanged', loadVoices)
    return () => synth.removeEventListener('voiceschanged', loadVoices)
  }, [])

  const speak = useCallback((text, { rate = 0.85, pitch = 1.0, volume = 0.9 } = {}) => {
    const synth = synthRef.current
    if (!synth || !enabledRef.current || !text) return

    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.volume = volume
    if (voiceRef.current) utterance.voice = voiceRef.current

    synth.speak(utterance)
  }, [])

  const stop = useCallback(() => {
    synthRef.current?.cancel()
  }, [])

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  return { speak, stop, isSupported }
}
