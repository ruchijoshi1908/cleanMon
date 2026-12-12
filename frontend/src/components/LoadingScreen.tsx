import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'

export function LoadingScreen() {
  return (
    <motion.div
      className="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
      aria-label="Loading CleanMon GO"
      role="status"
    >
      <motion.span
        className="loading-mark"
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <Leaf size={26} />
      </motion.span>
      <span className="loading-name">CLEANMON GO</span>
      <span className="loading-caption">Preparing your next expedition</span>
    </motion.div>
  )
}
