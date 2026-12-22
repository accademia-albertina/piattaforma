'use client'

import { Button as AriaButton } from 'react-aria-components'

import { apriPreferenzeCookie } from '@/lib/consenso/browser'

/** Apre il pannello delle preferenze cookie (footer, Cookie policy). */
export function PulsantePreferenzeCookie({
  className,
  children = 'Preferenze cookie',
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <AriaButton className={className} onPress={apriPreferenzeCookie} aria-haspopup="dialog">
      {children}
    </AriaButton>
  )
}
