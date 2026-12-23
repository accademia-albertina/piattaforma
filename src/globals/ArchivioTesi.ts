import type { GlobalConfig } from 'payload'

import { nascostaA } from '@/access/pannello'
import { isAdmin } from '@/access/roles'
import { allineaVoceArchivioTesi } from '@/seed/archivio-tesi'

/**
 * Chi consulta l’archivio tesi (Fede, 2026-12-22: per ora solo i supervisori). Lo cambia
 * l’admin; il menu del sito si allinea da solo (voce «Archivio tesi» sotto Studente).
 */
export const ArchivioTesi: GlobalConfig = {
  slug: 'archivio-tesi',
  label: 'Consultazione archivio tesi',
  typescript: { interface: 'ImpostazioniArchivioTesi' },
  admin: {
    hidden: nascostaA('archivio-tesi'),
    group: 'Didattica',
    description:
      'Chi può consultare l’archivio tesi. I supervisori si scelgono nella scheda di ogni utente.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => isAdmin(req.user),
  },
  hooks: {
    afterChange: [
      async ({ req }) => {
        await allineaVoceArchivioTesi(req.payload, req)
      },
    ],
  },
  fields: [
    {
      name: 'consultazione',
      label: 'Consultazione',
      type: 'radio',
      required: true,
      defaultValue: 'supervisori',
      admin: { layout: 'vertical' },
      options: [
        {
          value: 'supervisori',
          label: 'Solo i supervisori: l’archivio non compare nel menu del sito',
        },
        {
          value: 'account',
          label:
            'Tutti gli account (studenti, docenti, personale): vedono le tesi segnate come visibili',
        },
      ],
    },
  ],
}
