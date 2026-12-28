'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components'

import {
  MENU_IN_EVIDENZA,
  MENU_ISTITUZIONALE,
  MENU_PRINCIPALE,
  MENU_SERVIZI,
  type GruppoMenu,
  type VoceMenu,
} from '@/lib/navigazione'

import { BarraServizi } from '../BarraServizi/BarraServizi'
import { MenuLink } from '../MenuLink/MenuLink'
import { MenuUtente, type UtenteCollegato } from '../MenuUtente/MenuUtente'
import { RicercaRapida } from '../RicercaRapida/RicercaRapida'

import { useMediaQuery, useTestata } from './hooks'

import styles from './SiteHeader.module.css'

export type SiteHeaderProps = {
  /** Pagina corrente (per aria-current). Se assente si ricava dall'URL. */
  currentHref?: string
  servizi?: typeof MENU_SERVIZI
  inEvidenza?: VoceMenu[]
  colonne?: GruppoMenu[][]
  /** Utente collegato (storie e test); se assente lo chiede al server. */
  utente?: UtenteCollegato | null
  /** Home della Pinacoteca: se c’è, la barra in alto permette di passare da un sito all’altro. */
  pinacoteca?: string
}

export function SiteHeader({
  currentHref,
  servizi = MENU_SERVIZI,
  inEvidenza = MENU_IN_EVIDENZA,
  colonne = MENU_PRINCIPALE,
  utente,
  pinacoteca,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const path = currentHref ?? pathname

  // Il menu si chiude quando si cambia pagina (stato aggiornato durante il render, senza effetto).
  const [ultimoPath, setUltimoPath] = useState(pathname)
  if (ultimoPath !== pathname) {
    setUltimoPath(pathname)
    setOpen(false)
  }

  // Esc chiude il menu e riporta il focus sul pulsante.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Con il menu aperto la pagina sotto non scorre: scorre solo il pannello.
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prima = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prima
    }
  }, [open])

  // La barra rossa resta in alto mentre si scorre: lo spazio che occupa non deve coprire
  // l'elemento che riceve il focus (scroll-padding).
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const header = headerRef.current
    if (!header || typeof ResizeObserver === 'undefined') return
    const html = document.documentElement
    const osserva = new ResizeObserver(() => {
      html.style.scrollPaddingTop = `${header.offsetHeight}px`
    })
    osserva.observe(header)
    return () => {
      osserva.disconnect()
      html.style.scrollPaddingTop = ''
    }
  }, [])

  // Il pannello del menu arriva fino in fondo allo schermo (su telefono la pagina sotto non
  // deve spuntare): l'altezza disponibile dipende da dove finisce la barra rossa.
  useEffect(() => {
    const header = headerRef.current
    if (!open || !header) return
    const aggiorna = () =>
      header.style.setProperty(
        '--altezza-pannello',
        `${Math.max(0, window.innerHeight - header.getBoundingClientRect().bottom)}px`,
      )
    aggiorna()
    // La barra si accorcia con una transizione: si ricalcola anche alla fine
    header.addEventListener('transitionend', aggiorna)
    window.addEventListener('resize', aggiorna)
    return () => {
      header.removeEventListener('transitionend', aggiorna)
      window.removeEventListener('resize', aggiorna)
    }
  }, [open])

  const { compatto, nascosta } = useTestata(open)
  const desktop = useMediaQuery('(min-width: 64rem)', true)

  const current = (href: string) => (path === href ? 'page' : undefined)

  const voci = (g: GruppoMenu) => (
    <ul className={styles.groupList}>
      {g.voci.map((v) => (
        <li key={v.href}>
          <MenuLink voce={v} current={current(v.href)} />
        </li>
      ))}
    </ul>
  )

  // Da computer è la prima colonna; da telefono sta sotto le sezioni, senza ripetere le voci
  // istituzionali che sono già in fondo al menu.
  const vociEvidenza = desktop
    ? inEvidenza
    : inEvidenza.filter((v) => !MENU_ISTITUZIONALE.some((i) => i.href === v.href))
  const evidenza = vociEvidenza.length > 0 && (
    <div key="evidenza" className={`${styles.column} ${styles.highlight}`}>
      <h2 className={styles.highlightTitle}>In evidenza</h2>
      <ul className={styles.highlightList}>
        {vociEvidenza.map((v) => (
          <li key={v.href}>
            <MenuLink voce={v} current={current(v.href)} />
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <>
      {/* La barra dei servizi scorre via con la pagina; resta fissa solo la barra rossa. */}
      <BarraServizi
        siti={pinacoteca ? { attuale: 'accademia', accademia: '/', pinacoteca } : undefined}
        {...servizi}
      />

      <header
        ref={headerRef}
        className={styles.header}
        data-compatto={compatto || undefined}
        data-nascosta={nascosta || undefined}
      >
        <Disclosure isExpanded={open} onExpandedChange={setOpen} className={styles.main}>
          <div className={`container ${styles.mainInner}`}>
            <Link href="/" className={styles.brand}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG statico, non serve l'ottimizzazione di next/image */}
              <img
                src="/brand/logo-albertina-bianco.svg"
                alt="Accademia Albertina di Belle Arti di Torino, home"
                width={166}
                height={76}
              />
            </Link>

            <div className={styles.actions}>
              <MenuUtente
                classePulsante={styles.iconButton}
                classeEtichetta={styles.iconLabel}
                utente={utente}
              />
              <RicercaRapida
                classePulsante={styles.iconButton}
                classeEtichetta={styles.iconLabel}
              />
              <Button slot="trigger" ref={triggerRef} className={styles.menuToggle}>
                <span className={styles.burger} aria-hidden="true" data-open={open || undefined}>
                  <span />
                  <span />
                  <span />
                </span>
                <span className={styles.iconLabel}>Menu</span>
              </Button>
            </div>
          </div>

          <DisclosurePanel className={styles.panel}>
            <nav aria-label="Principale" className={styles.menu}>
              <div className={`container ${styles.megaMenu}`}>
                {desktop && evidenza}
                {colonne.map((gruppi) => (
                  <div key={gruppi[0].titolo} className={styles.column}>
                    {gruppi.map((g) =>
                      desktop ? (
                        <div key={g.titolo} className={styles.group}>
                          <h2 className={styles.groupTitle}>{g.titolo}</h2>
                          {voci(g)}
                        </div>
                      ) : (
                        // Su mobile i gruppi sono a fisarmonica: la lista intera sarebbe lunghissima.
                        <Disclosure
                          key={g.titolo}
                          className={styles.group}
                          defaultExpanded={g.voci.some((v) => v.href === path)}
                        >
                          <Heading level={2} className={styles.groupTitle}>
                            <Button slot="trigger" className={styles.groupToggle}>
                              {g.titolo}
                              <ChevronDown size={20} strokeWidth={1.5} aria-hidden />
                            </Button>
                          </Heading>
                          <DisclosurePanel>{voci(g)}</DisclosurePanel>
                        </Disclosure>
                      ),
                    )}
                  </div>
                ))}
                {!desktop && evidenza}
              </div>
              {!desktop && (
                <ul className={styles.istituzionali}>
                  {MENU_ISTITUZIONALE.map((v) => (
                    <li key={v.href}>
                      <MenuLink voce={v} current={current(v.href)} />
                    </li>
                  ))}
                </ul>
              )}
            </nav>
          </DisclosurePanel>
        </Disclosure>
      </header>

      {open && (
        // Il velo chiude il menu al clic; da tastiera si chiude con Esc o con il pulsante.
        <div className={styles.velo} aria-hidden="true" onClick={() => setOpen(false)} />
      )}
    </>
  )
}
