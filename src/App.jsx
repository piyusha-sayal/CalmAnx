import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from './context/AuthContext'
import AuthScreen from './screens/AuthScreen'
import LandingScreen from './screens/LandingScreen'
import HomeScreen from './screens/HomeScreen'
import StateSelectScreen from './screens/StateSelectScreen'
import ReassuranceScreen from './screens/ReassuranceScreen'
import BreathingScreen from './screens/BreathingScreen'
import GroundingScreen from './screens/GroundingScreen'
import UnderstandingScreen from './screens/UnderstandingScreen'
import OverthinkingScreen from './screens/OverthinkingScreen'
import CalmCompleteScreen from './screens/CalmCompleteScreen'
import CheckInScreen from './screens/CheckInScreen'
import InsightsScreen from './screens/InsightsScreen'
import LearnScreen from './screens/LearnScreen'
import EmergencyScreen from './screens/EmergencyScreen'
import SettingsScreen from './screens/SettingsScreen'
import AnxiousFlowScreen from './screens/AnxiousFlowScreen'
import CompanionScreen from './screens/CompanionScreen'
import GamesScreen from './screens/GamesScreen'
import ExercisesScreen from './screens/ExercisesScreen'
import ProgressiveMuscleScreen from './screens/ProgressiveMuscleScreen'
import BodyScanScreen from './screens/BodyScanScreen'
import QuickCalmScreen from './screens/QuickCalmScreen'

export default function App() {
  const { user, loading } = useAuth()
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedState, setSelectedState] = useState(null)
  const [flowMode, setFlowMode] = useState(null)
  const [authState, setAuthState] = useState('landing') // 'landing' | 'signin' | 'signup'
  const [discreetMode, setDiscreetMode] = useState(() => localStorage.getItem('discreetMode') === 'true')

  // Apply discreet body background
  useState(() => {
    const apply = (on) => {
      document.body.style.background = on
        ? '#0d0d0f'
        : 'linear-gradient(160deg, #F5F0EC 0%, #EDE8F5 50%, #E8F0EA 100%)'
    }
    apply(localStorage.getItem('discreetMode') === 'true')
  })

  if (loading) {
    return (
      <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(160deg, #E8F5E9 0%, #F3E5F5 50%, #E3F2FD 100%)' }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ fontSize: '2.5rem' }}
        >
          🧘
        </motion.div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="app-container">
        <div className="screen-container">
          <AnimatePresence mode="wait">
            {authState === 'landing' ? (
              <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }} style={{ height: '100%' }}>
                <LandingScreen
                  onGetStarted={() => setAuthState('signup')}
                  onSignIn={() => setAuthState('signin')}
                />
              </motion.div>
            ) : (
              <motion.div key="auth" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ height: '100%' }}>
                <AuthScreen defaultTab={authState} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  const navigate = (screen, data = null) => {
    if (data?.selectedState) setSelectedState(data.selectedState)
    if ('flowMode' in (data || {})) setFlowMode(data.flowMode)
    setCurrentScreen(screen)
  }

  // Show bottom nav only on main screens
  const showBottomNav = ['home', 'check-in', 'insights', 'learn', 'settings'].includes(currentScreen)

  // Flow screens that hide bottom nav
  const isFlowScreen = ['state-select', 'reassurance', 'breathing', 'grounding', 'understanding', 'overthinking', 'calm-complete', 'anxious-flow', 'companion', 'exercises', 'muscle-relax', 'body-scan', 'quick-calm'].includes(currentScreen)

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen navigate={navigate} />
      case 'state-select':
        return <StateSelectScreen navigate={navigate} />
      case 'reassurance':
        return <ReassuranceScreen navigate={navigate} />
      case 'quick-calm':
        return <QuickCalmScreen navigate={navigate} />
      case 'breathing':
        return <BreathingScreen navigate={navigate} flowMode={flowMode} />
      case 'grounding':
        return <GroundingScreen navigate={navigate} />
      case 'understanding':
        return <UnderstandingScreen navigate={navigate} selectedState={selectedState} />
      case 'overthinking':
        return <OverthinkingScreen navigate={navigate} />
      case 'calm-complete':
        return <CalmCompleteScreen navigate={navigate} />
      case 'check-in':
        return <CheckInScreen navigate={navigate} />
      case 'insights':
        return <InsightsScreen navigate={navigate} />
      case 'learn':
        return <LearnScreen navigate={navigate} />
      case 'settings':
        return <SettingsScreen navigate={navigate} discreetMode={discreetMode} onDiscreetChange={(val) => {
          setDiscreetMode(val)
          document.body.style.background = val
            ? '#0d0d0f'
            : 'linear-gradient(160deg, #F5F0EC 0%, #EDE8F5 50%, #E8F0EA 100%)'
        }} />
      case 'emergency':
        return <EmergencyScreen navigate={navigate} />
      case 'anxious-flow':
        return <AnxiousFlowScreen navigate={navigate} />
      case 'companion':
        return <CompanionScreen navigate={navigate} />
      case 'games':
        return <GamesScreen navigate={navigate} />
      case 'exercises':
        return <ExercisesScreen navigate={navigate} />
      case 'muscle-relax':
        return <ProgressiveMuscleScreen navigate={navigate} />
      case 'body-scan':
        return <BodyScanScreen navigate={navigate} />
      default:
        return <HomeScreen navigate={navigate} />
    }
  }

  return (
    <div className={`app-container ${showBottomNav ? 'has-nav' : ''} ${discreetMode ? 'discreet' : ''}`}>
      <div className="screen-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>
      {showBottomNav && (
        <div className="bottom-nav-outer">
          <nav className="bottom-nav">
            <button
              className={`nav-item ${currentScreen === 'home' ? 'active' : ''}`}
              onClick={() => navigate('home')}
            >
              <span className="nav-icon">🏠</span>
              <span>Home</span>
            </button>
            <button
              className={`nav-item ${currentScreen === 'check-in' ? 'active' : ''}`}
              onClick={() => navigate('check-in')}
            >
              <span className="nav-icon">🤍</span>
              <span>Check-In</span>
            </button>
            <button
              className={`nav-item ${currentScreen === 'insights' ? 'active' : ''}`}
              onClick={() => navigate('insights')}
            >
              <span className="nav-icon">📊</span>
              <span>Insights</span>
            </button>
            <button
              className={`nav-item ${currentScreen === 'learn' ? 'active' : ''}`}
              onClick={() => navigate('learn')}
            >
              <span className="nav-icon">📚</span>
              <span>Learn</span>
            </button>
            <button
              className={`nav-item ${currentScreen === 'settings' ? 'active' : ''}`}
              onClick={() => navigate('settings')}
            >
              <span className="nav-icon">⚙️</span>
              <span>Settings</span>
            </button>
          </nav>
        </div>
      )}
    </div>
  )
}
