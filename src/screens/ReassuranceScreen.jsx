import { useState, useEffect } from 'react'

export default function ReassuranceScreen({ navigate }) {
  const messages = [
    "Hey… I'm here with you.",
    "This feels intense, but you're safe.",
    "Let's slow this down together."
  ]

  const [messageIndex, setMessageIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (messageIndex < messages.length) {
      const timer = setTimeout(() => {
        if (messageIndex < messages.length - 1) {
          setIsVisible(false)
          setTimeout(() => {
            setMessageIndex(messageIndex + 1)
            setIsVisible(true)
          }, 600)
        } else {
          // Last message shown, auto-advance after 2 seconds
          setTimeout(() => {
            navigate('breathing')
          }, 2000)
        }
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [messageIndex, navigate])

  return (
    <div className="screen screen-center">
      <div
        style={{
          minHeight: '300px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}
      >
        <div
          style={{
            opacity: isVisible ? 1 : 0,
            transition: 'opacity 0.6s ease',
            textAlign: 'center'
          }}
        >
          <h2 style={{ fontSize: '2rem', lineHeight: '1.6', color: '#E2E8F0' }}>
            {messages[messageIndex]}
          </h2>
        </div>
      </div>

      <div style={{ marginTop: 'auto', marginBottom: '32px', textAlign: 'center', width: '100%', padding: '0 24px' }}>
        <button
          className="clay-btn"
          onClick={() => navigate('breathing')}
        >
          I'm ready
        </button>
      </div>
    </div>
  )
}
