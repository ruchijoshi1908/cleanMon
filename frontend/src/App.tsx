import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { CollectionPage } from './pages/CollectionPage'
import { DashboardPage } from './pages/DashboardPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LandingPage } from './pages/LandingPage'
import { ProfilePage } from './pages/ProfilePage'
import { MissionsPage } from './pages/MissionsPage'
import { GuildPage } from './pages/GuildPage'
import { ReportsPage } from './pages/ReportsPage'
import { CleanupPage } from './pages/CleanupPage'
import { LoadingScreen } from './components/LoadingScreen'
import { GameProgressProvider } from './store/GameProgressContext'
import type { GameScreen } from './types/game'
import './App.css'
import './Game.css'
import './AdventureTheme.css'

const ExplorePage = lazy(async () => {
  const module = await import('./pages/ExplorePage')
  return { default: module.ExplorePage }
})

const ScannerPage = lazy(async () => {
  const module = await import('./pages/ScannerPage')
  return { default: module.ScannerPage }
})

const EncounterPage = lazy(async () => {
  const module = await import('./pages/EncounterPage')
  return { default: module.EncounterPage }
})

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [screen, setScreen] = useState<GameScreen>('landing')
  const [encounterMonsterId, setEncounterMonsterId] = useState<string | null>(null)
  const [encounterReturnScreen, setEncounterReturnScreen] = useState<GameScreen>('explore')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 800)
    return () => window.clearTimeout(timeout)
  }, [])

  function startEncounter(monsterId: string, returnScreen: GameScreen) {
    setEncounterMonsterId(monsterId)
    setEncounterReturnScreen(returnScreen)
    setScreen('encounter')
  }

  function renderScreen() {
    switch (screen) {
      case 'landing':
        return <LandingPage onNavigate={setScreen} />
      case 'explore':
        return (
          <Suspense fallback={<div className="game-page map-loading-route" role="status">Loading the field map…</div>}>
            <ExplorePage
              onNavigate={setScreen}
              onStartEncounter={(monsterId) => startEncounter(monsterId, 'explore')}
            />
          </Suspense>
        )
      case 'scanner':
        return (
          <Suspense fallback={<div className="game-page map-loading-route" role="status">Preparing the scanner…</div>}>
            <ScannerPage onStartEncounter={(monsterId) => startEncounter(monsterId, 'scanner')} />
          </Suspense>
        )
      case 'encounter':
        return encounterMonsterId ? (
          <Suspense fallback={<div className="game-page map-loading-route" role="status">Preparing the encounter…</div>}>
            <EncounterPage
              monsterId={encounterMonsterId}
              onBack={() => setScreen(encounterReturnScreen)}
              onViewCollection={() => setScreen('collection')}
              onReturnToMap={() => setScreen('explore')}
            />
          </Suspense>
        ) : <DashboardPage onNavigate={setScreen} />
      case 'collection':
        return <CollectionPage />
      case 'leaderboard':
        return <LeaderboardPage />
      case 'profile':
        return <ProfilePage />
      case 'missions':
        return <MissionsPage />
      case 'guild':
        return <GuildPage onStartEncounter={(monsterId) => startEncounter(monsterId, 'guild')} />
      case 'reports':
        return <ReportsPage />
      case 'cleanup':
        return <CleanupPage />
      case 'home':
        return <DashboardPage onNavigate={setScreen} />
    }
  }

  return (
    <GameProgressProvider>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={screen}
          className={`adventure-route ${screen === 'landing' ? 'adventure-route--landing' : ''}`}
          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.995 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.22, ease: 'easeOut' }}
        >
          {screen === 'landing' ? renderScreen() : (
            <main className="game-app">
              <Navigation activeScreen={screen} onNavigate={setScreen} />
              {renderScreen()}
            </main>
          )}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>{isLoading && <LoadingScreen />}</AnimatePresence>
    </GameProgressProvider>
  )
}

export default App
