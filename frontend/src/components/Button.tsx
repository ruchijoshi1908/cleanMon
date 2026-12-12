import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { ButtonVariant } from '../types/ui'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  className?: string
  href?: string
  variant?: ButtonVariant
}

export function Button({
  children,
  className = '',
  href,
  variant = 'primary',
  ...props
}: ButtonProps) {
  const classes = `button button--${variant} ${className}`.trim()

  if (href) {
    return (
      <a className={classes} href={href}>
        {children}
      </a>
    )
  }

  return (
    <button className={classes} type="button" {...props}>
      {children}
    </button>
  )
}
