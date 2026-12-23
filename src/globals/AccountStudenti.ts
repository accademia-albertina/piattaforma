import type { GlobalConfig } from 'payload'

import { nascostaA } from '@/access/pannello'
import { isAdmin } from '@/access/roles'

/**
 * Durata degli account studente (src/lib/account-studenti.ts). I due interruttori partono
 * spenti: li accende l'admin quando le regole sono approvate.
 */
export const AccountStudenti: GlobalConfig = {
  slug: 'account-studenti',
  label: 'Account degli studenti',
  typescript: { interface: 'ImpostazioniAccountStudenti' },
  admin: {
    hidden: nascostaA('account-studenti'),
    group: 'Sistema',
    description:
      'Quanto durano gli account degli studenti e quali si possono cancellare dopo la tesi. Agli studenti non arriva nessuna email.',
  },
  access: {
    read: ({ req }) => isAdmin(req.user),
    update: ({ req }) => isAdmin(req.user),
  },
  fields: [
    {
      name: 'scadenzaAttiva',
      label: 'Chiudi l’accesso alla scadenza',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Lo studente non entra più dal 1° aprile che segue i suoi 4 anni accademici (triennio) o 3 (biennio), cioè dopo l’ultima sessione di tesi. Esempio: triennio 2025/2026, fino al 31 marzo 2030. Non si cancella niente. Per dare più tempo a uno studente scrivi una data in “Accesso fino al” nella sua scheda. Chi non ha compilato il profilo di studio non scade.',
      },
    },
    {
      name: 'cancellazioneAttiva',
      label: 'Permetti di cancellare gli account dopo la tesi',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Gli account si possono cancellare da 3 mesi dopo la consegna, se la tesi è verificata. Nessuno viene cancellato da solo: scegli tu dall’elenco qui sotto.',
      },
    },
    {
      name: 'elenco',
      type: 'ui',
      admin: { components: { Field: '/components/admin/AccountStudenti' } },
    },
  ],
}
