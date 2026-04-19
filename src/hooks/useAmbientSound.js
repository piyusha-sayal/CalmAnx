import { useRef, useState, useEffect } from 'react'

export function useAmbientSound() {
  const ctxRef = useRef(null)
  const sourceRef = useRef(null)
  const [active, setActive] = useState(false)

  const stop = () => {
    if (sourceRef.current) {
      try { sourceRef.current.stop() } catch {}
      sourceRef.current = null
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {})
      ctxRef.current = null
    }
    setActive(false)
  }

  const start = (type = 'brown') => {
    stop()
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      ctxRef.current = ctx
      const bufferSize = ctx.sampleRate * 3
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      if (type === 'brown') {
        let lastOut = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          data[i] = (lastOut + 0.02 * white) / 1.02
          lastOut = data[i]
          data[i] *= 3.5
        }
      } else {
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
      }
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      const gain = ctx.createGain()
      gain.gain.value = 0.12
      source.connect(gain)
      gain.connect(ctx.destination)
      source.start()
      sourceRef.current = source
      setActive(true)
    } catch {}
  }

  const toggle = (type = 'brown') => {
    if (active) stop()
    else start(type)
  }

  useEffect(() => () => stop(), [])

  return { active, toggle }
}
