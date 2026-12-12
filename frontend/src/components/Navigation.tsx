import { ArrowUpRight, Leaf } from 'lucide-react'
import { Button } from './Button'

const links = [
  { label: 'The world', href: '#world' },
  { label: 'How to play', href: '#how-to-play' },
  { label: 'Our impact', href: '#impact' },
]

export function Navigation() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="CleanMon GO home">
        <span className="brand-mark" aria-hidden="true">
          <Leaf size={19} strokeWidth={2.2} />
        </span>
        <span className="brand-name">
          CLEANMON <span>GO</span>
        </span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <Button href="#expeditions" variant="secondary" className="nav-cta">
        Enter the wild <ArrowUpRight size={15} />
      </Button>
    </header>
  )
}
