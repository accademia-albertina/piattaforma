import type { StaticImageData } from 'next/image'

import { GIORNI, SEDE, VISITA_PREDEFINITA as P } from '@/content/pinacoteca'
import type { Media, MostraPinacoteca, Opera, OrariPinacoteca } from '@/payload-types'
import { srcImmagine } from '@/utilities/srcImmagine'

import { idYoutube, type Mostra, oggiATorino } from './mostre'

/** Dai documenti del pannello ai dati delle pagine della Pinacoteca. Parte “pura”, senza database. */

export type ImmagineMuseo = { immagine?: StaticImageData; alt?: string }

function immagineDa(file: number | Media | null | undefined): ImmagineMuseo {
  if (!file || typeof file !== 'object' || !file.url || !file.width || !file.height) return {}
  return {
    immagine: { src: srcImmagine(file.url), width: file.width, height: file.height },
    alt: file.alt ?? '',
  }
}

// ---- Orari e prezzi

const pieno = <T>(valori: T[] | null | undefined, predefiniti: T[]) =>
  valori?.length ? valori : predefiniti

/** Orari e prezzi completi: un campo vuoto nel pannello torna al valore iniziale. */
export function componiVisita(g: Partial<OrariPinacoteca>) {
  const giorno = GIORNI.find((d) => d.value === (g.giornoChiuso || P.giornoChiuso))!
  const telefono = g.telefono || P.telefono
  return {
    ...SEDE,
    apertura: g.apertura || P.apertura,
    chiusura: g.chiusura || P.chiusura,
    ultimoIngresso: g.ultimoIngresso || P.ultimoIngresso,
    giornoChiuso: giorno.label,
    /** “il mercoledì”, “la domenica”: per “tutti i giorni tranne…”. */
    tranne: giorno.tranne,
    giorniAperti: GIORNI.filter((d) => d !== giorno).map((d) => d.schema),
    intero: g.intero ?? P.intero,
    ridotto: g.ridotto ?? P.ridotto,
    scuole: g.scuole ?? P.scuole,
    guidaAdulti: g.guidaAdulti ?? P.guidaAdulti,
    guidaScuole: g.guidaScuole ?? P.guidaScuole,
    scontoGruppi: g.scontoGruppi ?? P.scontoGruppi,
    telefono: { label: telefono, href: `tel:${telefono.replace(/[^+\d]/g, '')}` },
    email: g.email || P.email,
    biglietti: g.biglietti || P.biglietti,
    riduzioni: pieno(
      g.riduzioni?.map((r) => r.voce),
      P.riduzioni,
    ),
    gratuita: pieno(
      g.gratuita?.map((r) => r.voce),
      P.gratuita,
    ),
    proposte: pieno(
      g.proposte?.map(({ nome, durata, prezzo }) => ({ nome, durata, prezzo })),
      P.proposte,
    ),
  }
}

export type Visita = ReturnType<typeof componiVisita>

/** “10 €”, “7,50 €”: con lo spazio che non va a capo. */
export const euro = (n: number) =>
  `${n.toLocaleString('it-IT', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}\u00a0€`

// ---- Collezione

export function componiScheda(o: Opera) {
  return {
    slug: o.slug ?? String(o.id),
    autore: o.autore,
    vita: o.vita ?? '',
    provenienza: o.provenienza,
    testo: o.testo,
    inHome: Boolean(o.inHome),
    opere: (o.dipinti ?? []).map((d) => ({
      titolo: d.titolo,
      tecnica: d.tecnica,
      inventario: d.inventario,
      ...immagineDa(d.immagine),
    })),
  }
}

export type SchedaAutore = ReturnType<typeof componiScheda>

// ---- Mostre, eventi e approfondimenti

const giorno = (data?: string | null) => (data ? oggiATorino(new Date(data)) : undefined)

export function componiArticolo(m: MostraPinacoteca) {
  return {
    tipo: m.tipo,
    slug: m.slug ?? String(m.id),
    titolo: m.titolo,
    testo: m.sommario,
    corpo: m.testo,
    inizio: giorno(m.inizio),
    fine: giorno(m.fine),
    luogo: m.luogo || undefined,
    href: m.sito || undefined,
    video: (m.video ?? []).flatMap((v) => idYoutube(v.indirizzo) ?? []),
    ...immagineDa(m.immagine),
  }
}

export type Articolo = ReturnType<typeof componiArticolo>
export type Evento = Articolo & Mostra & { slug: string }
