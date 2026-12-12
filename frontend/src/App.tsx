import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { CollectionPage } from './pages/CollectionPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExplorePage } from './pages/ExplorePage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LandingPage } from './pages/LandingPage'
import { ProfilePage } from './pages/ProfilePage'
import { LoadingScreen } from './components/LoadingScreen'
import type { GameScreen } from './types/game'
import './App.css'
import './Game.css'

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
        return <ExplorePage onNavigate={setScreen} />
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
