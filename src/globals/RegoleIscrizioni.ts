import type { GlobalConfig } from 'payload'

import { nascostaA } from '@/access/pannello'
import { isAdmin } from '@/access/roles'

/**
 * Interruttore del controllo sul piano di studi (Fede, 2026-12-22): si parte con l'avviso e si
 * passa al blocco quando i docenti di tutti gli insegnamenti sono assegnati. Lo cambia l'admin.
 */
export const RegoleIscrizioni: GlobalConfig = {
  slug: 'regole-iscrizioni',
  label: 'Regole delle iscrizioni',
  typescript: { interface: 'RegoleIscrizioni' },
  admin: {
    hidden: nascostaA('regole-iscrizioni'),
    group: 'Iscrizioni ed esami',
    description: 'Come si applica il piano di studi alle iscrizioni a corsi ed esami.',
  },
  access: {
    read: () => true,
    update: ({ req }) => isAdmin(req.user),
  },
  fields: [
    {
      name: 'controlloPiano',
      label: 'Controllo del piano di studi',
      type: 'radio',
      required: true,
      defaultValue: 'avviso',
      admin: { layout: 'vertical' },
      options: [
        {
          value: 'avviso',
          label:
            'Avviso: lo studente vede il suo piano e i corsi fuori piano sono segnalati, ma può iscriversi',
        },
        {
          value: 'blocco',
          label:
            'Blocco: solo i corsi del piano, un esame a scelta per livello e i corsi autorizzati; serve il profilo di studio',
        },
        { value: 'spento', label: 'Spento: nessun controllo e nessuna segnalazione' },
      ],
    },
  ],
}
