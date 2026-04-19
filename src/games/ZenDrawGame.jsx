import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const PALETTE = [
  { color: '#7B68EE', name: 'lavender' },
  { color: '#7DCEA0', name: 'sage' },
  { color: '#6EC6E8', name: 'sky' },
  { color: '#F0B8D0', name: 'rose' },
  { color: '#DDA0DD', name: 'plum' },
  { color: '#F7DC6F', name: 'gold' },
]

export default function ZenDrawGame({ onBack }) {
  const canvasRef = useRef(null)
  const isDrawing = useRef(false)
  const lastPos = useRef(null)
  const animFrame = useRef(null)
  const [currentColor, setCurrentColor] = useState(PALETTE[0].color)
  const [strokeCount, setStrokeCount] = useState(0)
  const [showHint, setShowHint] = useState(true)
  const colorRef = useRef(currentColor)

  useEffect(() => { colorRef.current = currentColor }, [currentColor])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    ctx.fillStyle = '#0F172A'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Fade loop: gently overlay background to fade old strokes
    const fade = () => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.012)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      animFrame.current = requestAnimationFrame(fade)
    }
    animFrame.current = requestAnimationFrame(fade)

    return () => cancelAnimationFrame(animFrame.current)
  }, [])

  const getPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    if (e.touches) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const startDraw = (e) => {
    e.preventDefault()
    isDrawing.current = true
    lastPos.current = getPos(e)
    setShowHint(false)
    setStrokeCount(c => c + 1)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e)
    const last = lastPos.current

    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.strokeStyle = colorRef.current
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.globalAlpha = 0.85
    ctx.stroke()
    ctx.globalAlpha = 1

    lastPos.current = pos
  }

  const stopDraw = () => { isDrawing.current = false; lastPos.current = null }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0F172A'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setStrokeCount(0)
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px 8px', textAlign: 'center', background: '#0F172A', zIndex: 10 }}>
        <p style={{ color: '#94A3B8', fontSize: '0.85rem' }}>Draw freely. Your strokes will slowly drift away.</p>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: 'crosshair' }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />

        {showHint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none', gap: '12px',
            }}
          >
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }} style={{ fontSize: '2.5rem' }}>✍️</motion.div>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>Start drawing...</p>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <div style={{ background: '#0F172A', padding: '12px 16px 20px', borderTop: '1px solid #1E293B' }}>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '12px' }}>
          {PALETTE.map(({ color, name }) => (
            <button
              key={color}
              title={name}
              onClick={() => setCurrentColor(color)}
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: color,
                border: currentColor === color ? '3px solid white' : '3px solid transparent',
                cursor: 'pointer',
                boxShadow: currentColor === color ? `0 0 10px ${color}` : 'none',
                transition: 'all 0.2s',
                flexShrink: 0,
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button className="clay-btn secondary" onClick={clearCanvas} style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            Clear
          </button>
          <button className="clay-btn secondary" onClick={onBack} style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            ← Back
          </button>
        </div>
      </div>
    </div>
  )
}
