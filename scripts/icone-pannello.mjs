// Genera src/app/(payload)/_icone-menu.scss: le icone del menu laterale del pannello.
// Il menu di Payload non accetta icone, quindi si aggiungono via CSS (maschera SVG che
// prende il colore del testo). Rilancia lo script se cambi ICONE_SEZIONI:
//   node scripts/icone-pannello.mjs && npx prettier --write "src/app/(payload)/_icone-menu.scss"
import { writeFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as lucide from 'lucide-react'

const ICONE = {
  'nav-pagine': 'FileText',
  'nav-avvisi': 'Megaphone',
  'nav-domande': 'CircleHelp',
  'nav-media': 'Images',
  'nav-corsi': 'BookOpen',
  'nav-docenti': 'GraduationCap',
  'nav-dottorandi': 'Microscope',
  'nav-calendari': 'CalendarDays',
  'nav-finestre-iscrizione': 'CalendarClock',
  'nav-iscrizioni-corsi': 'ClipboardCheck',
  'nav-appelli': 'NotebookPen',
  'nav-iscrizioni-esami': 'ClipboardPen',
  'nav-profili-studio': 'Route',
  'nav-global-account-studenti': 'UserRoundX',
  'nav-global-regole-iscrizioni': 'SlidersHorizontal',
  'nav-prenotazioni-segreteria': 'CalendarCheck',
  'nav-global-sportello-segreteria': 'Clock',
  'nav-albo': 'ClipboardList',
  'nav-trasparenza': 'Scale',
  'nav-scuole': 'Landmark',
  'nav-pubblicazioni': 'LibraryBig',
  'nav-opere': 'Frame',
  'nav-mostre': 'GalleryVerticalEnd',
  'nav-global-orari-pinacoteca': 'Ticket',
  'nav-tesi': 'BookMarked',
  'nav-global-archivio-tesi': 'BookLock',
  'nav-users': 'Users',
  'nav-email-inviate': 'Mail',
  'nav-segnalazioni': 'MessageSquareWarning',
  'nav-global-moduli-contatto': 'Inbox',
  'nav-registro-attivita': 'History',
  'nav-global-navigazione': 'PanelsTopLeft',
  'nav-global-home': 'AppWindow',
}

const svg = (nome) =>
  renderToStaticMarkup(
    createElement(lucide[nome], { size: 20, strokeWidth: 1.5, color: '#000' }),
  ).replace(/ class="[^"]*"/, '')

let out = `// FILE GENERATO da scripts/icone-pannello.mjs: non modificarlo a mano.\n\n`
for (const [id, nome] of Object.entries(ICONE)) {
  out += `#${id}::before {\n  mask-image: url("data:image/svg+xml,${encodeURIComponent(svg(nome))}");\n}\n\n`
}
writeFileSync(new URL('../src/app/(payload)/_icone-menu.scss', import.meta.url), out)
console.log('ok', Object.keys(ICONE).length, 'icone')
