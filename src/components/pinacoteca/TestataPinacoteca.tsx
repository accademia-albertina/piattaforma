'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Button, Disclosure, DisclosurePanel } from 'react-aria-components'

import type { VoceMenu } from '@/lib/navigazione'

import { BarraServizi } from '../BarraServizi/BarraServizi'
import { MenuLink } from '../MenuLink/MenuLink'
import { useTestata } from '../SiteHeader/hooks'

import styles from './TestataPinacoteca.module.css'

export type VocePinacoteca = VoceMenu & {
  /** Altri indirizzi della sezione, es. gli approfondimenti, che si raggiungono da Collezione. */
  anche?: string[]
}

export type TestataPinacotecaProps = {
  /** Home della Pinacoteca: "/" sul suo dominio, "/pinacoteca" in anteprima. */
  home: string
  /** Indirizzo del sito dell’Accademia. */
  accademia: string
  voci: VocePinacoteca[]
  /** Voci a destra nella barra in alto. */
  servizi: VoceMenu[]
}

/**
 * Testata della Pinacoteca. La barra rosso scuro è quella dell’Accademia e unisce i due siti;
 * sotto, logo e menu sono trasparenti sulla foto e prendono il fondo scuro quando si scorre.
 */
export function TestataPinacoteca({ home, accademia, voci, servizi }: TestataPinacotecaProps) {
  const [aperto, setAperto] = useState(false)
  const { compatto, nascosta } = useTestata(aperto)
  const percorso = usePathname() ?? ''

  const elenco = (
    <ul>
      {voci.map((v) => (
        <li key={v.href}>
          <MenuLink
            voce={v}
            // Anche nelle pagine sotto la sezione, es. la scheda di un’opera
            current={
              [v.href, ...(v.anche ?? [])].some(
                (h) => percorso === h || percorso.startsWith(`${h}/`),
              )
                ? 'page'
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <BarraServizi
        siti={{ attuale: 'pinacoteca', accademia, pinacoteca: home }}
        destra={servizi}
      />

      <header
        className={styles.testata}
        data-pieno={compatto || aperto || undefined}
        data-nascosta={nascosta || undefined}
      >
        <Disclosure isExpanded={aperto} onExpandedChange={setAperto}>
          <div className={`container ${styles.riga}`}>
            <a href={home} className={styles.logo}>
              {/* eslint-disable-next-line @next/next/no-img-element -- logo statico, già leggero */}
              <img
                src="/brand/logo-pinacoteca-chiaro.png"
                alt="Pinacoteca dell’Accademia Albertina di Belle Arti di Torino, home"
                width={590}
                height={340}
              />
            </a>
            <nav aria-label="Principale" className={styles.menu}>
              {elenco}
            </nav>
            <Button slot="trigger" className={styles.pulsanteMenu}>
              <span className={styles.righe} aria-hidden="true" data-aperto={aperto || undefined}>
                <span />
                <span />
              </span>
              <span>Menu</span>
            </Button>
          </div>
          <DisclosurePanel className={styles.pannello}>
            {/* Una voce è un salto nella pagina: il pannello si chiude per mostrarla */}
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Invio sui link genera già un clic */}
            <div className="container" onClick={() => setAperto(false)}>
              <nav aria-label="Menu">{elenco}</nav>
            </div>
          </DisclosurePanel>
        </Disclosure>
      </header>
    </>
  )
}
