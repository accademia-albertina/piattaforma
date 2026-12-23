'use client'

import { type ReactNode, useEffect, useState } from 'react'
import {
  Button,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  type Key,
} from 'react-aria-components'

import styles from './Fisarmonica.module.css'

export type VoceFisarmonica = { id: string; titolo: string; contenuto: ReactNode }

/**
 * Voci che si aprono e chiudono (pattern WAI-ARIA Accordion). Più voci possono restare aperte.
 * Con `ancore` ogni voce ha un indirizzo (#id): chi arriva da un link la trova già aperta.
 */
export function Fisarmonica({
  voci,
  livello = 3,
  ancore = false,
}: {
  voci: VoceFisarmonica[]
  livello?: 2 | 3 | 4
  ancore?: boolean
}) {
  const [aperte, setAperte] = useState<Set<Key>>(new Set())

  useEffect(() => {
    if (!ancore) return
    const apri = () => {
      const id = voci.find((v) => `#${encodeURIComponent(v.id)}` === window.location.hash)?.id
      if (!id) return
      setAperte((prima) => new Set(prima).add(id))
      document.getElementById(id)?.scrollIntoView({ block: 'start' })
    }
    apri()
    window.addEventListener('hashchange', apri)
    return () => window.removeEventListener('hashchange', apri)
  }, [ancore, voci])

  return (
    <DisclosureGroup
      allowsMultipleExpanded
      expandedKeys={aperte}
      onExpandedChange={setAperte}
      className={styles.group}
    >
      {voci.map((v) => (
        <Disclosure key={v.id} id={v.id} className={styles.item}>
          <Heading level={livello} className={styles.heading}>
            <Button slot="trigger" className={styles.trigger}>
              <span id={ancore ? v.id : undefined} className={ancore ? styles.ancora : undefined}>
                {v.titolo}
              </span>
              <svg
                className={styles.icon}
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </Button>
          </Heading>
          <DisclosurePanel className={styles.panel}>
            <div className={styles.body}>{v.contenuto}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  )
}
