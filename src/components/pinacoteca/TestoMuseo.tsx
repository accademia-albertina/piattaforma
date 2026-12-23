import { Fragment, type ReactNode } from 'react'

import styles from './TestoMuseo.module.css'

/** _corsivo_ e [link](indirizzo) dentro una riga di testo. */
function inRiga(testo: string): ReactNode[] {
  return testo.split(/(_[^_]+_|\[[^\]]+\]\([^)]+\))/).map((pezzo, i) => {
    const link = pezzo.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link)
      return (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      )
    if (/^_[^_]+_$/.test(pezzo)) return <em key={i}>{pezzo.slice(1, -1)}</em>
    return <Fragment key={i}>{pezzo}</Fragment>
  })
}

/** Testi lunghi della Pinacoteca: paragrafi, «## » per i titoli e «- » per gli elenchi. */
export function TestoMuseo({ blocchi }: { blocchi: string[] }) {
  const gruppi: (string | string[])[] = []
  for (const b of blocchi) {
    const ultimo = gruppi.at(-1)
    if (!b.startsWith('- ')) gruppi.push(b)
    else if (Array.isArray(ultimo)) ultimo.push(b.slice(2))
    else gruppi.push([b.slice(2)])
  }
  return (
    <div className={styles.testo}>
      {gruppi.map((g, i) =>
        Array.isArray(g) ? (
          <ul key={i}>
            {g.map((v) => (
              <li key={v}>{inRiga(v)}</li>
            ))}
          </ul>
        ) : g.startsWith('## ') ? (
          <h2 key={i}>{g.slice(3)}</h2>
        ) : (
          <p key={i}>{inRiga(g)}</p>
        ),
      )}
    </div>
  )
}
