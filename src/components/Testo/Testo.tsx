import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'
import { Fragment, type ReactNode, cloneElement, isValidElement } from 'react'

import { IconaScuola } from '@/components/IconaScuola/IconaScuola'
import { dividiLink } from '@/utilities/autolink'
import { ATTRIBUTI_ESTERNO, AVVISO_NUOVA_SCHEDA, linkEsterno } from '@/utilities/linkEsterno'
import { lexicalToText } from '@/utilities/lexicalText'
import { slugify } from '@/utilities/slugify'
import { slugScuolaDaLink } from '@/utilities/linkScuola'
import { attributiFile, tipoAnteprima } from '@/utilities/pdf'

import styles from './Testo.module.css'
import { percorsoScuola } from '@/lib/percorsi'

// Gli avvisi importati da WordPress hanno gli indirizzi scritti come testo:
// qui diventano link, a meno che non siano già dentro un link.
// I link a tutti i PDF (anche di altri siti) e alle immagini del sito si aprono nel
// visualizzatore, anche se nell'editor è stata spuntata “nuova scheda”.
// I link ad altri siti si aprono sempre in una nuova scheda, anche senza la spunta.

/** Avviso per i lettori di schermo in fondo a un link che apre una nuova scheda. */
const nuovaScheda = (
  <span key="nuova-scheda" className="visually-hidden">
    {AVVISO_NUOVA_SCHEDA}
  </span>
)

/** Link a un altro sito: nuova scheda, senza passare il sito di provenienza. */
function linkFuori(href: string, children: ReactNode, key?: number) {
  return (
    <a key={key} href={href} {...ATTRIBUTI_ESTERNO}>
      {children}
      {nuovaScheda}
    </a>
  )
}

/** Link a un file che si apre nel visualizzatore: niente nuova scheda. */
function linkAnteprima(href: string | undefined, children: React.ReactNode) {
  if (!href || !tipoAnteprima(href)) return null
  return (
    <a href={href} {...attributiFile(href)}>
      {children}
    </a>
  )
}
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Titoli di sezione con un'ancora dal testo, per i link diretti (es. /privacy-policy#moduli-di-contatto)
  // Un titolo 1 nel testo (pagine importate da WordPress) diventa titolo 2: il titolo 1 della
  // pagina è già nella testata e deve essercene uno solo (WCAG 1.3.1, 2.4.6).
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag === 'h1' ? 'h2' : node.tag
    const id =
      Tag === 'h2' || Tag === 'h3'
        ? slugify(lexicalToText({ root: { children: [node] } }, 200)) || undefined
        : undefined
    return <Tag id={id}>{nodesToJSX({ nodes: node.children })}</Tag>
  },
  // Tabelle con i nostri stili (non quelli in linea di Payload) e intestazioni con scope:
  // la prima riga di intestazione vale per le colonne, la prima colonna per le righe.
  table: ({ node, nodesToJSX }) => (
    // Contenitore scorrevole raggiungibile da tastiera (WCAG 2.1.1)
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div className={styles.tabella} tabIndex={0} role="region" aria-label="Tabella">
      <table>
        <tbody>{nodesToJSX({ nodes: node.children })}</tbody>
      </table>
    </div>
  ),
  tablerow: ({ node, nodesToJSX }) => <tr>{nodesToJSX({ nodes: node.children })}</tr>,
  tablecell: ({ node, nodesToJSX }) => {
    const stato = typeof node.headerState === 'number' ? node.headerState : 0
    const props = {
      colSpan: node.colSpan && node.colSpan > 1 ? node.colSpan : undefined,
      rowSpan: node.rowSpan && node.rowSpan > 1 ? node.rowSpan : undefined,
      children: nodesToJSX({ nodes: node.children }),
    }
    if (stato & 1) return <th scope="col" {...props} />
    if (stato & 2) return <th scope="row" {...props} />
    return <td {...props} />
  },
  link: (args) => {
    const base = defaultConverters.link
    if (typeof base !== 'function') return null
    // Link a una scuola (anche col vecchio indirizzo WordPress): pagina nuova e icona della scuola
    const scuola =
      args.node.fields?.linkType !== 'internal' && slugScuolaDaLink(args.node.fields?.url)
    if (scuola) {
      return (
        <a href={percorsoScuola(scuola)} className={styles.linkScuola}>
          <IconaScuola scuola={scuola} size={28} className={styles.iconaScuola} />
          <span>{args.nodesToJSX({ nodes: args.node.children })}</span>
        </a>
      )
    }
    const anteprima =
      args.node.fields?.linkType !== 'internal' &&
      linkAnteprima(args.node.fields?.url, args.nodesToJSX({ nodes: args.node.children }))
    if (anteprima) return anteprima
    const url = args.node.fields?.url
    if (args.node.fields?.linkType !== 'internal' && url && linkEsterno(url))
      return linkFuori(url, args.nodesToJSX({ nodes: args.node.children }))
    const link = base(args)
    // “Nuova scheda” spuntata nell'editor: chi usa un lettore di schermo deve saperlo (G201)
    if (args.node.fields?.newTab && isValidElement<{ children?: ReactNode }>(link)) {
      return cloneElement(link, undefined, link.props.children, nuovaScheda)
    }
    return link
  },
  autolink: (args) => {
    const base = defaultConverters.autolink
    if (typeof base !== 'function') return null
    const anteprima = linkAnteprima(
      args.node.fields?.url,
      args.nodesToJSX({ nodes: args.node.children }),
    )
    if (anteprima) return anteprima
    const url = args.node.fields?.url
    if (url && linkEsterno(url))
      return linkFuori(url, args.nodesToJSX({ nodes: args.node.children }))
    return base(args)
  },
  // File caricati nel testo: le immagini si ingrandiscono nel visualizzatore,
  // PDF e altri file diventano link con il nome del file.
  upload: (args) => {
    const base = defaultConverters.upload
    const doc = args.node.value as {
      url?: string | null
      mimeType?: string | null
      filename?: string | null
      alt?: string | null
    } | null
    if (typeof doc !== 'object' || !doc?.url) return null
    const mime = typeof doc.mimeType === 'string' ? doc.mimeType : null
    const nome = (typeof doc.filename === 'string' && doc.filename) || 'File'
    if (!mime?.startsWith('image')) {
      return (
        <a
          href={doc.url}
          {...attributiFile(doc.url, {
            mimeType: mime,
            scarica: true,
            titolo: nome,
            filename: nome,
          })}
        >
          {nome}
        </a>
      )
    }
    const alt = (args.node.fields?.alt as string | undefined) || doc.alt || ''
    return (
      <a
        href={doc.url}
        className={styles.ingrandisci}
        aria-label={`Ingrandisci: ${alt || nome}`}
        {...attributiFile(doc.url, { mimeType: mime, titolo: alt || nome, filename: nome })}
      >
        {typeof base === 'function' ? base(args) : null}
      </a>
    )
  },
  text: (args) => {
    const base = defaultConverters.text
    const render = (testo: string) =>
      typeof base === 'function' ? base({ ...args, node: { ...args.node, text: testo } }) : testo
    const tipoGenitore = (args.parent as { type?: string } | undefined)?.type
    if (tipoGenitore === 'link' || tipoGenitore === 'autolink') return render(args.node.text)
    const pezzi = dividiLink(args.node.text)
    if (pezzi.length === 1 && pezzi[0].tipo === 'testo') return render(args.node.text)
    return (
      <>
        {pezzi.map((p, i) =>
          p.tipo === 'link' ? (
            tipoAnteprima(p.href) ? (
              <a key={i} href={p.href} {...attributiFile(p.href)}>
                {render(p.testo)}
              </a>
            ) : linkEsterno(p.href) ? (
              linkFuori(p.href, render(p.testo), i)
            ) : (
              <a key={i} href={p.href}>
                {render(p.testo)}
              </a>
            )
          ) : (
            <Fragment key={i}>{render(p.testo)}</Fragment>
          ),
        )}
      </>
    )
  },
})

type Props = { data: SerializedEditorState | Record<string, unknown>; className?: string }

/** Testo ricco del sito: come RichText di Payload, con gli indirizzi resi cliccabili. */
export function Testo({ data, className }: Props) {
  return (
    <RichText
      data={data as SerializedEditorState}
      className={`${styles.testo} ${className ?? ''}`}
      converters={converters}
    />
  )
}
