import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

function resizeImageToDataURL(file, maxPx = 300) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const ratio = Math.min(maxPx / img.width, maxPx / img.height, 1)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * ratio)
        canvas.height = Math.round(img.height * ratio)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.75))
      }
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

export default function SettingsScreen({ navigate, discreetMode, onDiscreetChange }) {
  const { user, signOut } = useAuth()
  const [notifications, setNotifications] = useState(true)

  // Emergency Kit
  const [kitPhoto, setKitPhoto] = useState(() => localStorage.getItem('kit_photo') || null)
  const [kitVoice, setKitVoice] = useState(() => !!localStorage.getItem('kit_voice'))
  const [kitScript, setKitScript] = useState(() => localStorage.getItem('kit_script') || '')
  const [recording, setRecording] = useState(false)
  const [scriptSaved, setScriptSaved] = useState(false)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const canRecord = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const dataUrl = await resizeImageToDataURL(file)
    localStorage.setItem('kit_photo', dataUrl)
    setKitPhoto(dataUrl)
  }

  const clearPhoto = () => {
    localStorage.removeItem('kit_photo')
    setKitPhoto(null)
  }

  const handleVoiceUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      alert('File too large. Please choose an audio file under 3MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      localStorage.setItem('kit_voice', ev.target.result)
      setKitVoice(true)
    }
    reader.readAsDataURL(file)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      chunksRef.current = []
      mr.ondataavailable = (e) => chunksRef.current.push(e.data)
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const reader = new FileReader()
        reader.onload = (ev) => {
          localStorage.setItem('kit_voice', ev.target.result)
          setKitVoice(true)
          setRecording(false)
        }
        reader.readAsDataURL(blob)
      }
      mediaRef.current = mr
      mr.start()
      setRecording(true)
      setTimeout(() => {
        if (mediaRef.current?.state === 'recording') mediaRef.current.stop()
      }, 30000)
    } catch {
      alert('Microphone access denied. Try uploading an audio file instead.')
    }
  }

  const stopRecording = () => {
    if (mediaRef.current?.state === 'recording') mediaRef.current.stop()
  }

  const clearVoice = () => {
    localStorage.removeItem('kit_voice')
    setKitVoice(false)
  }

  const playVoicePreview = () => {
    const data = localStorage.getItem('kit_voice')
    if (data) new Audio(data).play()
  }

  const saveScript = () => {
    localStorage.setItem('kit_script', kitScript)
    setScriptSaved(true)
    setTimeout(() => setScriptSaved(false), 1800)
  }

  const handleClearData = () => {
    if (window.confirm('Are you sure? This will delete all your check-ins and history.')) {
      localStorage.removeItem('checkIns')
      alert('Your data has been cleared.')
    }
  }

  const handleDiscreetToggle = () => {
    const next = !discreetMode
    localStorage.setItem('discreetMode', String(next))
    onDiscreetChange?.(next)
  }

  return (
    <div className="screen screen-content">
      <div style={{ textAlign: 'center', marginBottom: '32px', padding: '0 24px' }}>
        <h2 style={{ marginBottom: '8px' }}>Settings</h2>
        <p className="text-muted">Customize your experience</p>
      </div>

      {/* Notifications */}
      <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <label style={{ fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>📬 Notifications</label>
          <button
            onClick={() => setNotifications(!notifications)}
            style={{
              padding: '8px 16px',
              background: notifications ? 'linear-gradient(145deg, var(--sage), var(--sage-dark))' : 'linear-gradient(145deg, var(--surface-2), var(--border))',
              border: 'none', borderRadius: '20px',
              color: notifications ? '#fff' : 'var(--text-muted)',
              fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s ease',
            }}
          >
            {notifications ? 'On' : 'Off'}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Receive gentle reminders to check in with yourself
        </p>
      </div>

      {/* Discreet Mode */}
      <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>🫥 Discreet Mode</label>
          <button
            onClick={handleDiscreetToggle}
            style={{
              padding: '8px 16px',
              background: discreetMode ? 'linear-gradient(145deg, #334155, #1E293B)' : 'linear-gradient(145deg, var(--surface-2), var(--border))',
              border: 'none', borderRadius: '20px',
              color: discreetMode ? '#CBD5E1' : 'var(--text-muted)',
              fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s ease',
            }}
          >
            {discreetMode ? 'On' : 'Off'}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Minimal dark interface with haptic breathing cues for public use
        </p>
      </div>

      {/* Emergency Kit */}
      <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
        <h4 style={{ marginBottom: '4px' }}>🛡️ Emergency Kit</h4>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Personal items shown when you enter emergency calm mode
        </p>

        {/* Calming Photo */}
        <div style={{ marginBottom: '18px' }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text)' }}>📷 Calming photo</p>
          {kitPhoto ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img
                src={kitPhoto}
                alt="calming"
                style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }}
              />
              <button
                onClick={clearPhoto}
                style={{ fontSize: '0.82rem', color: 'var(--rose)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Remove
              </button>
            </div>
          ) : (
            <label style={{
              display: 'inline-block', padding: '8px 16px', borderRadius: '20px',
              border: '1.5px dashed var(--border)', fontSize: '0.85rem', color: 'var(--text-muted)',
              cursor: 'pointer', transition: 'border-color 0.2s',
            }}>
              Choose photo
              <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
            </label>
          )}
        </div>

        {/* Voice Note */}
        <div style={{ marginBottom: '18px' }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text)' }}>🎙️ Voice note</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Record your own calming words or a message from someone you trust
          </p>
          {kitVoice ? (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={playVoicePreview}
                style={{
                  padding: '7px 14px', borderRadius: '20px', border: '1.5px solid var(--sage)',
                  background: 'rgba(139,175,141,0.1)', color: 'var(--sage-dark)',
                  fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                ▶ Play
              </button>
              <button
                onClick={clearVoice}
                style={{ fontSize: '0.82rem', color: 'var(--rose)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Remove
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {canRecord && (
                <button
                  onClick={recording ? stopRecording : startRecording}
                  style={{
                    padding: '7px 14px', borderRadius: '20px',
                    border: `1.5px solid ${recording ? 'var(--rose)' : 'var(--border)'}`,
                    background: recording ? 'rgba(196,144,154,0.1)' : 'transparent',
                    color: recording ? 'var(--rose)' : 'var(--text-muted)',
                    fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  {recording ? '⏹ Stop (max 30s)' : '🎙 Record'}
                </button>
              )}
              <label style={{
                display: 'inline-block', padding: '7px 14px', borderRadius: '20px',
                border: '1.5px dashed var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)',
                cursor: 'pointer',
              }}>
                Upload audio
                <input type="file" accept="audio/*" onChange={handleVoiceUpload} style={{ display: 'none' }} />
              </label>
            </div>
          )}
        </div>

        {/* Coping Script */}
        <div>
          <p style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text)' }}>📝 Coping words</p>
          <textarea
            className="checkin-textarea"
            value={kitScript}
            onChange={e => { setKitScript(e.target.value); setScriptSaved(false) }}
            placeholder="e.g. I am safe. This feeling is temporary. I have handled this before."
            rows={3}
            style={{ width: '100%', padding: '10px 12px', fontFamily: 'inherit', marginBottom: '8px' }}
          />
          <button
            onClick={saveScript}
            style={{
              padding: '7px 20px', borderRadius: '20px',
              background: scriptSaved ? 'var(--sage)' : 'var(--surface-container)',
              border: '1.5px solid var(--outline-var)',
              color: scriptSaved ? '#fff' : 'var(--on-surface)',
              fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
              fontFamily: 'inherit', transition: 'all 0.2s',
            }}
          >
            {scriptSaved ? '✓ Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* About */}
      <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>ℹ️ About</h4>
        <p style={{ fontSize: '0.9rem', color: 'var(--text)', margin: '8px 0' }}><strong>CalmAnx v1.0</strong></p>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '8px 0' }}>
          An anxiety companion app designed to help you understand, manage, and work through anxiety with compassion.
        </p>
      </div>

      {/* Resources */}
      <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>🌐 Resources</h4>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          If you're in crisis or need support, reach out to:
        </p>
        <ul style={{ marginLeft: '20px', color: 'var(--text)', lineHeight: '1.8', fontSize: '0.9rem' }}>
          <li>National Suicide Prevention Lifeline: 988</li>
          <li>Crisis Text Line: Text HOME to 741741</li>
        </ul>
      </div>

      {/* Account */}
      {user && (
        <div className="clay-card" style={{ marginBottom: '16px', marginLeft: '24px', marginRight: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <p style={{ fontWeight: 600, margin: 0, fontSize: '0.95rem' }}>{user.name || 'Anonymous'}</p>
              <p style={{ color: 'var(--on-surface-var)', fontSize: '0.82rem', margin: '2px 0 0' }}>{user.email}</p>
            </div>
            <span style={{ fontSize: '2rem' }}>👤</span>
          </div>
          <button
            onClick={signOut}
            style={{
              width: '100%', padding: '12px',
              background: 'var(--surface-container)', border: '1.5px solid var(--outline-var)',
              borderRadius: '14px', color: 'var(--on-surface)', fontSize: '0.9rem',
              fontWeight: 600, cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>
      )}

      {/* Danger Zone */}
      <div className="clay-card" style={{ marginBottom: '24px', marginLeft: '24px', marginRight: '24px', background: 'rgba(196,144,154,0.08)', border: '1px solid rgba(196,144,154,0.25)' }}>
        <h4 style={{ marginBottom: '12px', color: 'var(--rose-dk, #B06070)' }}>⚠️ Danger Zone</h4>
        <button
          onClick={handleClearData}
          style={{
            width: '100%', padding: '12px',
            background: 'rgba(196,144,154,0.15)',
            border: '1.5px solid var(--rose)',
            borderRadius: '16px',
            color: 'var(--rose-dk, #B06070)',
            fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s ease',
          }}
        >
          Clear all data
        </button>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '8px 0 0' }}>
          This action cannot be undone.
        </p>
      </div>

      <div style={{ height: '20px' }} />
    </div>
  )
}
