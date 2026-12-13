import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { CollectionPage } from './pages/CollectionPage'
import { DashboardPage } from './pages/DashboardPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LandingPage } from './pages/LandingPage'
import { ProfilePage } from './pages/ProfilePage'
import { LoadingScreen } from './components/LoadingScreen'
import type { GameScreen } from './types/game'
import './App.css'
import './Game.css'

const ExplorePage = lazy(async () => {
  const module = await import('./pages/ExplorePage')
  return { default: module.ExplorePage }
})

const ScannerPage = lazy(async () => {
  const module = await import('./pages/ScannerPage')
  return { default: module.ScannerPage }
})

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [screen, setScreen] = useState<GameScreen>('home')

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 800)
    return () => window.clearTimeout(timeout)
  }, [])

  function renderScreen() {
    switch (screen) {
      case 'landing':
        return <LandingPage onNavigate={setScreen} />
      case 'explore':
        return (
          <Suspense fallback={<div className="game-page map-loading-route" role="status">Loading the field map…</div>}>
            <ExplorePage onNavigate={setScreen} />
          </Suspense>
        )
      case 'scanner':
        return (
          <Suspense fallback={<div className="game-page map-loading-route" role="status">Preparing the scanner…</div>}>
            <ScannerPage />
          </Suspense>
        )
      case 'collection':
        return <CollectionPage />
      case 'leaderboard':
        return <LeaderboardPage />
      case 'profile':
        return <ProfilePage />
      case 'home':
        return <DashboardPage onNavigate={setScreen} />
    }
  }

  return (
    <>
      {screen === 'landing' ? renderScreen() : (
        <main className="game-app">
          <Navigation activeScreen={screen} onNavigate={setScreen} />
          {renderScreen()}
        </main>
      )}
      <AnimatePresence>{isLoading && <LoadingScreen />}</AnimatePresence>
    </>
  )
}

export default App
