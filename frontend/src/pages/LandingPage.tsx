import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Footprints,
  Leaf,
  MapPin,
  Sparkles,
  Sprout,
} from 'lucide-react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { MonsterSprite } from '../components/MonsterSprite'
import { Navigation } from '../components/Navigation'
import { demoMonsters } from '../store/demoGameData'
import type { GameScreen } from '../types/game'

const expeditions = [
  {
    number: '01',
    title: 'Find your path',
    description: 'Step outside and uncover the hidden wild all around you.',
    icon: Compass,
    tone: 'moss',
  },
  {
    number: '02',
    title: 'Leave it better',
    description: 'Spot a little litter. Make a real-world difference together.',
    icon: Sprout,
    tone: 'lime',
  },
  {
    number: '03',
    title: 'Grow the guild',
    description: 'Every small act adds to a brighter, thriving world.',
    icon: Sparkles,
    tone: 'mint',
  },
]

interface LandingPageProps {
  onNavigate: (screen: GameScreen) => void
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <main id="top" className="site-shell">
      <Navigation activeScreen="landing" onNavigate={onNavigate} />

      <section className="hero-section" id="world">
        <div className="hero-copy">
          <motion.div
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.55 }}
          >
            <span className="eyebrow-dot" />
            A new kind of adventure
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.7 }}
          >
            The world is
            <br />
            your <span className="text-glow">wild.</span>
          </motion.h1>

          <motion.p
            className="hero-tagline"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.65 }}
          >
            Catch. Report. Restore.
          </motion.p>
          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.65 }}
          >
            Explore your neighborhood, discover its hidden magic, and join a
            community making every little corner a better place.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: 0.65 }}
          >
            <Button onClick={() => onNavigate('home')}>
              PLAY NOW <ArrowRight size={17} />
            </Button>
            <a className="text-link" href="#how-to-play">
              Discover the game <ArrowDown size={15} />
            </a>
          </motion.div>

          <motion.div
            className="player-note"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.55, duration: 0.7 }}
          >
            <div className="avatar-stack" aria-hidden="true">
              <span>J</span>
              <span>M</span>
              <span>A</span>
              <span className="avatar-plus">+</span>
            </div>
            <p>
              <strong>Good things grow together.</strong>
              <br />
              Join a growing crew of explorers
            </p>
          </motion.div>
        </div>

        <motion.div
          className="hero-art"
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 1, ease: [0.2, 0.75, 0.25, 1] }}
          aria-label="Original CleanMon GO adventure city with friendly monsters"
          role="img"
        >
          <div className="art-glow" />
          <div className="hero-city-skyline" aria-hidden="true">
            <i className="hero-building hero-building--one" />
            <i className="hero-building hero-building--two" />
            <i className="hero-building hero-building--three" />
            <i className="hero-building hero-building--four" />
          </div>
          <div className="orbit orbit--one" />
          <div className="orbit orbit--two" />
          <div className="orbit orbit--three" />
          <div className="sky-moon" />
          <div className="constellation constellation--one">✦</div>
          <div className="constellation constellation--two">✧</div>
          <div className="constellation constellation--three">·</div>
          <div className="forest-ridge forest-ridge--back" />
          <div className="forest-ridge forest-ridge--mid" />
          <div className="forest-ridge forest-ridge--front" />
          <div className="trail-line" />
          <div className="tree tree--left">
            <span />
          </div>
          <div className="tree tree--right">
            <span />
          </div>
          <div className="tree tree--small">
            <span />
          </div>
          <div className="hero-monster hero-monster--plastic"><MonsterSprite variant={demoMonsters[0].color} large /></div>
          <div className="hero-monster hero-monster--organic"><MonsterSprite variant={demoMonsters[1].color} large /></div>
          <div className="hero-monster hero-monster--electric"><MonsterSprite variant={demoMonsters[2].color} large /></div>
          <span className="hero-cloud hero-cloud--one" />
          <span className="hero-cloud hero-cloud--two" />
          <span className="hero-butterfly hero-butterfly--one">✦</span>
          <span className="hero-butterfly hero-butterfly--two">✧</span>
          <div className="waypoint waypoint--one">
            <span />
          </div>
          <div className="waypoint waypoint--two">
            <span />
          </div>
          <div className="art-label art-label--top">
            <span className="label-icon">
              <MapPin size={14} />
            </span>
            <span>
              <small>FIELD NOTE 004</small>
              <strong>Somewhere green</strong>
            </span>
          </div>
          <div className="art-label art-label--bottom">
            <span className="pulse-ring" />
            <span>
              <small>WORLD STATUS</small>
              <strong>Blooming beautifully</strong>
            </span>
            <ArrowUpRight size={15} />
          </div>
          <div className="art-stamp">
            <span>GO</span>
            <LeafMark />
          </div>
        </motion.div>
      </section>

      <section className="signal-strip" id="impact" aria-label="Community impact">
        <div className="strip-intro">
          <span className="strip-line" />
          <span>Small steps, real-world magic</span>
        </div>
        <div className="impact-stat">
          <strong>01</strong>
          <span>planet to explore</span>
        </div>
        <div className="impact-stat">
          <strong>∞</strong>
          <span>ways to make it better</span>
        </div>
        <div className="impact-stat impact-stat--last">
          <Footprints size={19} />
          <span>your adventure starts here</span>
        </div>
        <div className="landing-monster-row">
          <div><p className="section-kicker">MEET THE WILD THINGS</p><strong>A field guide full of new friends.</strong></div>
          {demoMonsters.slice(0, 4).map((monster) => (
            <div className="landing-monster-chip" key={monster.id}>
              <MonsterSprite variant={monster.color} />
              <span>{monster.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="expedition-section" id="expeditions">
        <div className="section-heading" id="how-to-play">
          <div>
            <p className="section-kicker">Your next chapter</p>
            <h2>Everyday, <span>extraordinary.</span></h2>
          </div>
          <p className="section-description">
            A little curiosity can change a whole world. Here’s how your
            adventure unfolds.
          </p>
        </div>

        <div className="expedition-grid">
          {expeditions.map((expedition, index) => {
            const Icon = expedition.icon
            return (
              <motion.div
                key={expedition.number}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: index * 0.12, duration: 0.55 }}
              >
                <Card className={`expedition-card expedition-card--${expedition.tone}`}>
                  <div className="card-topline">
                    <span className="card-number">{expedition.number}</span>
                    <span className="card-icon"><Icon size={20} /></span>
                  </div>
                  <h3>{expedition.title}</h3>
                  <p>{expedition.description}</p>
                  <span className="card-arrow" aria-hidden="true">
                    <ArrowUpRight size={17} />
                  </span>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#top">
          <span className="brand-mark" aria-hidden="true"><Leaf size={17} /></span>
          <span className="brand-name">CLEANMON <span>GO</span></span>
        </a>
        <p>Made for curious people and a living planet.</p>
        <span className="footer-note">AN ADVENTURE THAT GIVES BACK <span>✦</span></span>
      </footer>
    </main>
  )
}

function LeafMark() {
  return (
    <span className="stamp-leaf" aria-hidden="true">
      <Sprout size={24} strokeWidth={1.6} />
    </span>
  )
}
