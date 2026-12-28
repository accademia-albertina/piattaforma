import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { canAccessBackend, hasRole } from '@/access/roles'
import { TestataPagina } from '@/components'
import { payloadClient } from '@/lib/payload'

import styles from './attesa.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Stato dell’account',
  robots: { index: false },
}

/**
 * Dove arriva il personale al primo accesso con Google: l'account esiste ma il ruolo
 * lo assegna un amministratore (studenti e docenti in elenco sono abilitati da soli).
 */
export default async function AccessoInAttesa() {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const abilitato = Boolean(user?.roles?.length)
  const pannello = canAccessBackend(user)
  const studente = hasRole(user, 'studente')
  // Il profilo dei dottorandi lo aggiorna la vicedirezione: qui il link a quello pubblicato
  const profilo =
    user && hasRole(user, 'dottorando')
      ? (
          await payload.find({
            collection: 'dottorandi',
            where: { account: { equals: user.id } },
            select: { slug: true },
            limit: 1,
            depth: 0,
          })
        ).docs[0]
      : null
  const dove = pannello
    ? { label: 'Vai al pannello', href: '/admin' }
    : studente
      ? { label: 'Vai alla tua area', href: '/la-mia-area' }
      : profilo?.slug
        ? { label: 'Vedi il tuo profilo', href: `/dottorati/albertina/dottorandi/${profilo.slug}` }
        : { label: 'Torna al sito', href: '/' }

  return (
    <div className={`container ${styles.pagina}`}>
      <TestataPagina
        occhiello="Area riservata"
        titolo={abilitato ? 'Il tuo account è abilitato' : 'Account in attesa di abilitazione'}
        sommario={
          !abilitato
            ? null
            : pannello
              ? 'Puoi entrare nel pannello con il tuo ruolo.'
              : studente
                ? 'Nella tua area trovi corsi, esami, appuntamenti e tesi.'
                : 'Non devi fare altro: per cambiare il tuo profilo pubblico scrivi alla vicedirezione.'
        }
      />
      {abilitato ? (
        <Link href={dove.href} className="btn btn-primario">
          {dove.label}
        </Link>
      ) : (
        <>
          <p className={styles.intro}>
            {user ? (
              <>
                Hai effettuato l’accesso come <strong>{user.email}</strong>.{' '}
              </>
            ) : null}
            Il tuo account è stato creato. Un amministratore deve ora assegnarti il ruolo (per
            esempio Segreteria o Biblioteca): quando l’avrà fatto, ti basterà accedere di nuovo.
          </p>
          <div className={styles.azioni}>
            <Link href="/" className="btn btn-primario">
              Torna al sito
            </Link>
            {user && (
              <Link href="/admin/logout" className="btn btn-secondario">
                Esci
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  )
}
