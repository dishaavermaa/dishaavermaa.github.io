import { useRef, type ElementType, type ReactNode } from 'react'
import { useGlowRim } from '../hooks/useGlowRim'

interface GlowProps {
  as?: ElementType
  className?: string
  children: ReactNode
  // pass-through (href, target, rel, style, etc.)
  [key: string]: unknown
}

/**
 * Wraps content in a `.glow` element that grows on hover and shows a
 * cursor-tracking rose rim. Mirrors the vanilla `.glow` + injected `.glow-rim`.
 */
export function Glow({ as: Tag = 'div', className = '', children, ...rest }: GlowProps) {
  const ref = useRef<HTMLElement>(null)
  useGlowRim(ref)
  return (
    <Tag ref={ref} className={`glow ${className}`.trim()} {...rest}>
      {children}
      <span className="glow-rim" aria-hidden="true" />
    </Tag>
  )
}
