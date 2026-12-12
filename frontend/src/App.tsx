import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { LandingPage } from './pages/LandingPage'
import { LoadingScreen } from './components/LoadingScreen'
import './App.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 800)
    return () => window.clearTimeout(timeout)
  }, [])

  return (
    <>
      <LandingPage />
      <AnimatePresence>{isLoading && <LoadingScreen />}</AnimatePresence>
    </>
  )
}

export default App
