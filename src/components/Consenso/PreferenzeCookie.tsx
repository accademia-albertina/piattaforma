'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import {
  Button as AriaButton,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
  Switch,
} from 'react-aria-components'

import type { Categoria } from '@/lib/consenso/elenco'
import type { Scelte } from '@/lib/consenso/regole'

import { Button } from '../Button/Button'

import styles from './Consenso.module.css'

export type PreferenzeCookieProps = {
  isOpen: boolean
  onOpenChange: (aperto: boolean) => void
  categorie: Categoria[]
  /** Scelte attuali (null = mai scelto: tutto spento). */
  scelte: Scelte | null
  onSalva: (scelte: Scelte) => void
}

/** Pannello delle preferenze: un interruttore per ogni categoria facoltativa. */
export function PreferenzeCookie({
  isOpen,
  onOpenChange,
  categorie,
  scelte,
  onSalva,
}: PreferenzeCookieProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      className={styles.velo}
    >
      <Modal className={styles.finestra}>
        <Dialog className={styles.dialogo} aria-labelledby="preferenze-cookie-titolo">
          {({ close }) => (
            <Contenuto
              categorie={categorie}
              iniziali={scelte}
              onChiudi={close}
              onSalva={(s) => {
                onSalva(s)
                close()
              }}
            />
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

function Contenuto({
  categorie,
  iniziali,
  onChiudi,
  onSalva,
}: {
  categorie: Categoria[]
  iniziali: Scelte | null
  onChiudi: () => void
  onSalva: (s: Scelte) => void
}) {
  const [scelte, setScelte] = useState<Scelte>(
    iniziali ?? { esterni: false, statistiche: false },
  )
  const facoltative = categorie.filter((c) => !c.obbligatoria)
  const tutte = (valore: boolean) =>
    Object.fromEntries(facoltative.map((c) => [c.id, valore])) as Partial<Scelte>

  return (
    <>
      <div className={styles.testata}>
        <Heading slot="title" id="preferenze-cookie-titolo" className={styles.titolo}>
          Preferenze cookie
        </Heading>
        <AriaButton className={styles.chiudiFinestra} onPress={onChiudi} aria-label="Chiudi">
          <X size={20} strokeWidth={1.75} aria-hidden />
        </AriaButton>
      </div>
      <p className={styles.intro}>
        Scegli cosa attivare. Puoi cambiare idea quando vuoi; i dettagli di ogni cookie sono nella{' '}
        <Link href="/cookie-policy" onClick={onChiudi}>
          Cookie policy
        </Link>
        .
      </p>
      <ul className={styles.categorie}>
        {categorie.map((c) => (
          <li key={c.id} className={styles.categoria}>
            <div className={styles.categoriaTesto}>
              <h3 id={`cat-${c.id}`}>{c.titolo}</h3>
              <p id={`cat-${c.id}-desc`}>{c.descrizione}</p>
            </div>
            {c.obbligatoria ? (
              <span className={styles.sempre}>Sempre attivi</span>
            ) : (
              <Switch
                className={styles.interruttore}
                isSelected={scelte[c.id as keyof Scelte]}
                onChange={(v) => setScelte((s) => ({ ...s, [c.id]: v }))}
                aria-labelledby={`cat-${c.id}`}
                aria-describedby={`cat-${c.id}-desc`}
              >
                <span className={styles.binario} aria-hidden>
                  <span className={styles.pomello} />
                </span>
                <span className={styles.stato} aria-hidden>
                  {scelte[c.id as keyof Scelte] ? 'Attivi' : 'Spenti'}
                </span>
              </Switch>
            )}
          </li>
        ))}
      </ul>
      <div className={styles.azioniFinestra}>
        <Button variant="secondary" onPress={() => onSalva({ ...scelte, ...tutte(false) })}>
          Rifiuta tutti
        </Button>
        <Button variant="secondary" onPress={() => onSalva({ ...scelte, ...tutte(true) })}>
          Accetta tutti
        </Button>
        <Button variant="primary" onPress={() => onSalva(scelte)}>
          Salva le scelte
        </Button>
      </div>
    </>
  )
}
