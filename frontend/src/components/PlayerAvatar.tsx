import { useId } from 'react'
import type { DemoPlayer } from '../types/game'

interface PlayerAvatarProps {
  avatar: DemoPlayer['avatar']
  size?: 'small' | 'medium' | 'large'
  className?: string
}

const avatarColors: Record<DemoPlayer['avatar'], { sky: string; coat: string; leaf: string }> = {
  ranger: { sky: '#234c38', coat: '#91efaa', leaf: '#bcf978' },
  fern: { sky: '#334b3a', coat: '#c4e98b', leaf: '#83e7a0' },
  moss: { sky: '#30463f', coat: '#a4e7d2', leaf: '#b5ef7e' },
  sun: { sky: '#514638', coat: '#f0ce91', leaf: '#9dea9e' },
}

export function PlayerAvatar({ avatar, size = 'medium', className = '' }: PlayerAvatarProps) {
  const colors = avatarColors[avatar]
  const gradientId = useId()

  return (
    <span className={`player-avatar player-avatar--${size} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 64 64" role="presentation">
        <defs>
          <linearGradient id={`avatar-bg-${gradientId}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={colors.sky} />
            <stop offset="1" stopColor="#10251a" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill={`url(#avatar-bg-${gradientId})`} />
        <path d="M12 61c1-13 8-20 20-20s19 7 20 20" fill={colors.coat} />
        <path d="M20 31c0-12 5-19 13-19 9 0 14 7 14 19 0 9-5 15-14 15-8 0-13-6-13-15Z" fill="#e9c39c" />
        <path d="M18 29c0-14 7-22 17-22 9 0 14 7 14 18-4-1-8-4-10-8-5 6-12 9-21 9Z" fill="#17231c" />
        <path d="M24 28h5m8 0h5" stroke="#24332a" strokeLinecap="round" strokeWidth="2.5" />
        <path d="M29 37c2 2 5 2 7 0" fill="none" stroke="#9c5e51" strokeLinecap="round" strokeWidth="1.8" />
        <path d="M30 13c-5-7-1-10 3-5 3-8 8-4 5 2 9-3 10 3 2 5" fill={colors.leaf} stroke="#14351f" strokeWidth="1.5" />
        <path d="M31 15c2-3 5-5 8-6" fill="none" stroke="#39844e" strokeLinecap="round" strokeWidth="1.4" />
      </svg>
    </span>
  )
}
