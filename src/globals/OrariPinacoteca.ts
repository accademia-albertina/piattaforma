import type { ArrayField, GlobalConfig, NumberField, TextFieldSingleValidation } from 'payload'

import { nascostaA } from '@/access/pannello'
import { curaPinacoteca } from '@/access/pinacoteca'
import { GIORNI, VISITA_PREDEFINITA as P } from '@/content/pinacoteca'
import { rowLabel } from '@/fields/rowLabel'
import { ORA_VALIDA } from '@/lib/sportello-orari'

const validaOra: TextFieldSingleValidation = (v) =>
  !v || ORA_VALIDA.test(v) ? true : 'Scrivi l’ora come 10:00 o 17:30.'

const ora = (name: 'apertura' | 'chiusura' | 'ultimoIngresso', label: string) => ({
  name,
  label,
  type: 'text' as const,
  defaultValue: P[name],
  validate: validaOra,
  admin: { width: '33%' },
})

const prezzo = (
  name: 'intero' | 'ridotto' | 'scuole' | 'guidaAdulti' | 'guidaScuole' | 'scontoGruppi',
  label: string,
  description?: string,
): NumberField => ({
  name,
  label: `${label} (€)`,
  type: 'number',
  min: 0,
  defaultValue: P[name],
  admin: { width: '33%', step: 0.5, description },
})

const elenco = (name: 'riduzioni' | 'gratuita', label: string): ArrayField => ({
  name,
  label,
  type: 'array',
  labels: { singular: 'Voce', plural: 'Voci' },
  defaultValue: P[name].map((voce) => ({ voce })),
  admin: { ...rowLabel('voce', 'Voce'), initCollapsed: true },
  fields: [{ name: 'voce', label: 'Voce', type: 'text', required: true, maxLength: 200 }],
})

/**
 * Orari, prezzi e contatti della Pinacoteca. I valori iniziali sono in src/content/pinacoteca.ts;
 * un campo lasciato vuoto torna a quelli.
 */
export const OrariPinacoteca: GlobalConfig = {
  slug: 'orari-pinacoteca',
  label: 'Orari e prezzi',
  typescript: { interface: 'OrariPinacoteca' },
  admin: {
    hidden: nascostaA('orari-pinacoteca'),
    group: 'Pinacoteca',
    description:
      'Si scrivono qui una volta sola e cambiano in tutto il sito della Pinacoteca appena salvi.',
  },
  access: { read: () => true, update: curaPinacoteca },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Orari',
          fields: [
            {
              type: 'row',
              fields: [
                ora('apertura', 'Apertura'),
                ora('chiusura', 'Chiusura'),
                ora('ultimoIngresso', 'Ultimo ingresso'),
              ],
            },
            {
              name: 'giornoChiuso',
              label: 'Giorno di chiusura',
              type: 'select',
              defaultValue: P.giornoChiuso,
              options: GIORNI.map(({ value, label }) => ({ value, label })),
            },
          ],
        },
        {
          label: 'Biglietti',
          fields: [
            {
              type: 'row',
              fields: [
                prezzo('intero', 'Intero'),
                prezzo('ridotto', 'Ridotto'),
                prezzo('scuole', 'Scuole, a studente'),
              ],
            },
            elenco('riduzioni', 'Chi paga il ridotto'),
            elenco('gratuita', 'Chi entra gratis'),
          ],
        },
        {
          label: 'Gruppi e scuole',
          fields: [
            {
              name: 'proposte',
              label: 'Visite e laboratori',
              type: 'array',
              labels: { singular: 'Proposta', plural: 'Proposte' },
              defaultValue: P.proposte,
              admin: { ...rowLabel('nome', 'Proposta'), initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'nome',
                      label: 'Nome',
                      type: 'text',
                      required: true,
                      maxLength: 120,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'durata',
                      label: 'Durata',
                      type: 'text',
                      required: true,
                      maxLength: 40,
                      admin: { width: '25%', placeholder: '1 ora e 30' },
                    },
                    {
                      name: 'prezzo',
                      label: 'Prezzo a gruppo (€)',
                      type: 'number',
                      required: true,
                      min: 0,
                      admin: { width: '25%' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                prezzo('scontoGruppi', 'Sconto per più gruppi', 'Su ogni visita o laboratorio.'),
                prezzo('guidaAdulti', 'Con la propria guida, adulti', 'Prenotazione del gruppo.'),
                prezzo('guidaScuole', 'Con l’insegnante, scuole', 'Prenotazione del gruppo.'),
              ],
            },
          ],
        },
        {
          label: 'Contatti',
          fields: [
            { name: 'telefono', label: 'Telefono', type: 'text', defaultValue: P.telefono },
            { name: 'email', label: 'Email', type: 'email', defaultValue: P.email },
            {
              name: 'biglietti',
              label: 'Pagina per comprare i biglietti',
              type: 'text',
              defaultValue: P.biglietti,
              validate: (v: string | null | undefined) =>
                !v || /^https:\/\/\S+$/.test(v) || 'Inserisci un indirizzo che inizi con https://',
            },
          ],
        },
      ],
    },
  ],
}
