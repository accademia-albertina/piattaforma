'use client'

import { useEffect, useState } from 'react'

import { quandoApriPreferenze, salvaConsenso, useConsenso } from '@/lib/consenso/browser'
import { categorie as categorieInUso } from '@/lib/consenso/elenco'
import { serveBanner, TUTTE, NESSUNA_SCELTA, type ServiziStatistica } from '@/lib/consenso/regole'

import { BannerCookie } from './BannerCookie'
import { PreferenzeCookie } from './PreferenzeCookie'
import { applicaStatistiche } from './statistiche'

/**
 * Montato una volta nel layout del sito: banner (solo se servono consensi), pannello delle
 * preferenze (apribile da footer e Cookie policy) e caricamento delle statistiche dopo il sì.
 */
export function GestoreConsenso({ servizi }: { servizi: ServiziStatistica }) {
  const { consenso, pronto } = useConsenso()
  const [preferenze, setPreferenze] = useState(false)
  const elenco = categorieInUso(servizi)

  useEffect(() => quandoApriPreferenze(() => setPreferenze(true)), [])

  const statistiche = consenso?.scelte.statistiche === true
  useEffect(() => {
    if (!pronto) return
    applicaStatistiche(servizi, statistiche)
  }, [pronto, statistiche, servizi])

  const strumenti = [
    servizi.ga && 'Google Analytics',
    servizi.clarity && 'Microsoft Clarity',
  ].filter(Boolean) as string[]

  return (
    <>
      {pronto && !consenso && serveBanner(servizi) && !preferenze ? (
        <BannerCookie
          strumenti={strumenti}
          onAccetta={() => salvaConsenso(TUTTE)}
          onRifiuta={() => salvaConsenso(NESSUNA_SCELTA)}
          onPersonalizza={() => setPreferenze(true)}
        />
      ) : null}
      <PreferenzeCookie
        isOpen={preferenze}
        onOpenChange={setPreferenze}
        categorie={elenco}
        scelte={consenso?.scelte ?? null}
        onSalva={(s) => salvaConsenso(s)}
      />
    </>
  )
}
