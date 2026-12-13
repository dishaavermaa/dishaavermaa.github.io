import type { ElementType, ReactNode } from 'react'
import { useInView } from '../hooks/useInView'

interface RevealProps {
  as?: ElementType
  className?: string
  children: ReactNode
  [key: string]: unknown
}

/** Fade/rise-in on scroll — the vanilla `.reveal` → `.is-in` behaviour. */
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>()
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'is-in' : ''} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}
