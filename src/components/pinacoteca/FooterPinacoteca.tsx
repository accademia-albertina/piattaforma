import { VISITA } from '@/content/pinacoteca'
import { CONTATTI, type VoceMenu } from '@/lib/navigazione'

import { MenuLink } from '../MenuLink/MenuLink'

import styles from './FooterPinacoteca.module.css'

const SOCIAL: VoceMenu[] = [
  { label: 'Facebook', href: 'https://www.facebook.com/pinacotecalbertina', esterno: true },
  { label: 'Instagram', href: 'https://www.instagram.com/pinacotecalbertina/', esterno: true },
]

export type FooterPinacotecaProps = {
  accademia: string
  legale: VoceMenu[]
}

/** Footer della Pinacoteca, senza loghi: stanno solo in testata (Fede, 2026-12-23). */
export function FooterPinacoteca({ accademia, legale }: FooterPinacotecaProps) {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.griglia}`}>
        <div className={styles.nome}>
          <p>Pinacoteca Albertina</p>
          <p>
            Parte dell’<a href={accademia}>Accademia Albertina di Belle Arti di Torino</a>
          </p>
        </div>
        <section aria-labelledby="museo-contatti">
          <h2 id="museo-contatti">Contatti</h2>
          <address>
            <a href={VISITA.mappa} target="_blank" rel="noopener noreferrer">
              {VISITA.via}, {VISITA.cap} {VISITA.citta}
              <span className="visually-hidden"> (mappa, si apre in una nuova scheda)</span>
            </a>
            <a href={VISITA.telefono.href}>{VISITA.telefono.label}</a>
            <a href={`mailto:${VISITA.email}`}>{VISITA.email}</a>
          </address>
        </section>
        <section aria-labelledby="museo-orari">
          <h2 id="museo-orari">Orari</h2>
          <p>
            {VISITA.apertura} – {VISITA.chiusura}
            <br />
            {VISITA.giornoChiuso} chiuso
          </p>
        </section>
        <nav aria-labelledby="museo-social">
          <h2 id="museo-social">Seguici</h2>
          <ul>
            {SOCIAL.map((v) => (
              <li key={v.href}>
                <MenuLink voce={v} />
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={styles.firma}>
        <div className={`container ${styles.firmaRiga}`}>
          <p>
            C.F. {CONTATTI.codiceFiscale} · P.IVA {CONTATTI.partitaIva}
          </p>
          <nav aria-label="Note legali">
            <ul>
              {legale.map((v) => (
                <li key={v.href}>
                  <MenuLink voce={v} />
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
