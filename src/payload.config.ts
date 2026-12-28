import { postgresAdapter } from '@payloadcms/db-postgres'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { it } from '@payloadcms/translations/languages/it'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { EmailInviate } from './collections/EmailInviate'
import { Avvisi } from './collections/Avvisi'
import { Trasparenza } from './collections/Trasparenza'
import { Scuole } from './collections/Scuole'
import { Pagine } from './collections/Pagine'
import { Albo } from './collections/Albo'
import { FinestreIscrizione } from './collections/FinestreIscrizione'
import { IscrizioniCorsi } from './collections/IscrizioniCorsi'
import { Appelli } from './collections/Appelli'
import { IscrizioniEsami } from './collections/IscrizioniEsami'
import { ProfiliStudio } from './collections/ProfiliStudio'
import { PrenotazioniSegreteria } from './collections/PrenotazioniSegreteria'
import { CodiciEmail } from './collections/CodiciEmail'
import { Calendari } from './collections/Calendari'
import { Domande } from './collections/Domande'
import { Corsi } from './collections/Corsi'
import { Docenti } from './collections/Docenti'
import { Dottorandi } from './collections/Dottorandi'
import { Tesi } from './collections/Tesi'
import { Pubblicazioni } from './collections/Pubblicazioni'
import { Opere } from './collections/Opere'
import { Mostre } from './collections/Mostre'
import { RegistroAttivita } from './collections/RegistroAttivita'
import { puliziaSegnalazioni, Segnalazioni } from './collections/Segnalazioni'
import { AllegatiSegnalazioni } from './collections/AllegatiSegnalazioni'
import { Home } from './globals/Home'
import { SportelloSegreteria } from './globals/SportelloSegreteria'
import { AccountStudenti } from './globals/AccountStudenti'
import { ArchivioTesi } from './globals/ArchivioTesi'
import { RegoleIscrizioni } from './globals/RegoleIscrizioni'
import { OrariPinacoteca } from './globals/OrariPinacoteca'
import { Navigazione } from './globals/Navigazione'
import { DriveConnessione } from './globals/DriveConnessione'
import { EsitiImportazione } from './globals/EsitiImportazione'
import { ModuliContatto } from './globals/ModuliContatto'
import { adattatoreDrive } from './lib/drive/adattatore'
import { driveConfigurato } from './lib/drive/api'
import { endpointsDrive } from './lib/drive/endpoints'
import { endpointsWp } from './lib/wp-import/endpoints'
import { endpointsAccountStudenti } from './lib/account-studenti-server'
import { endpointsConsegnaTesi } from './lib/consegna-tesi-endpoints'
import { migrations } from './migrations'
import { adattatoreEmail } from './lib/email'
import { LIMITE_ASSOLUTO_BYTE } from './lib/limiti-upload'
import { puliziaRegistroEmail } from './lib/registro-email'
import { puliziaSportello } from './lib/pulizia-sportello'
import { registroAttivita } from './lib/registro'
import { chiudiBlocchiDocumenti, difeseApi } from './lib/difese-api'
import { seedCorsi } from './seed/corsi'
import { importaAvvisiWp } from './seed/avvisi-wp'
import { rimuoviDocenti } from './seed/docenti-rimossi'
import { importaDocentiWp } from './seed/docenti-wp'
import { importaDottorandiWp } from './seed/dottorandi-wp'
import { importaAlboWp, importaTrasparenzaWp } from './seed/albo-trasparenza-wp'
import { aggiornaLinkCalendari } from './seed/link-calendari'
import { aggiornaLinkPagine } from './seed/link-pagine'
import { importaPagineWp } from './seed/pagine-wp'
import { editor } from './fields/editor'
import { correggiLinkWpPagine } from './seed/link-wp-pagine'
import {
  aggiornaPagineWp,
  sincronizzaContenutiSuRichiesta,
} from './lib/wp-import/contenuti/sincronizza-contenuti'
import { creaDomande } from './seed/domande'
import { creaPagineNuove } from './seed/pagine-nuove'
import { convertiAvvisiAmmissioni } from './seed/avvisi-ammissioni'
import { aggiornaBandoDottorati } from './seed/dottorati-bando'
import { aggiornaLinkIsidata } from './seed/link-isidata'
import { correggiLinkMortiWp } from './seed/link-morti-wp'
import { correzioniRevisione } from './seed/correzioni-revisione'
import { aggiornaInformative } from './seed/informative'
import { aggiornaAccessibilita } from './seed/accessibilita'
import { aggiornaPaginaTesi } from './seed/pagina-tesi'
import { aggiornaPermalink } from './seed/permalink'
import { allineaVoceArchivioTesi, supervisoriTesiIniziali } from './seed/archivio-tesi'
import { importaAlbertinaPress } from './seed/albertina-press'
import { completaDipartimentiScuole } from './seed/dipartimenti-scuole'
import { importaContenutiScuole } from './seed/scuole-contenuti'
import { affidaBiblioteca } from './seed/biblioteca'
import { completaSommariPagine } from './seed/sommari-pagine'
import { correggiTitoliMaiuscoli } from './seed/titoli-maiuscoli'
import { importaPinacoteca } from './seed/pinacoteca/importa'
import { importaCalendari } from './seed/calendari'
import { correggiFacciata, seedDemo } from './seed/demo'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET mancante')
}

const config = buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      // Payload mette già lo spazio tra titolo e suffisso
      titleSuffix: '– Accademia Albertina',
      icons: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', url: '/brand/stemma-favicon-32.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', url: '/brand/stemma-favicon-192.png' },
        { rel: 'apple-touch-icon', url: '/pannello/icona-180.png', sizes: '180x180' },
      ],
      // Web app su iPhone/Android: da Safari “Aggiungi alla schermata Home” si apre a schermo intero.
      manifest: '/pannello/manifest.webmanifest',
      appleWebApp: { capable: true, title: 'Albertina', statusBarStyle: 'default' },
    },
    // Date in formato italiano (Payload di default usa “ottobre 22 2026, 5:34 PM”).
    dateFormat: 'd MMMM yyyy, HH:mm',
    // Niente Gravatar: è un servizio esterno (privacy) e la CSP lo blocca.
    avatar: { Component: '/components/admin/Avatar' },
    components: {
      providers: [
        '/components/admin/LinguaDate',
        '/components/admin/RicercaInMinuscolo',
        '/components/admin/ChiudiMenuFuori',
        '/components/admin/AccessibilitaPannello',
      ],
      beforeLogin: ['/components/admin/PrimaDelLogin'],
      actions: ['/components/admin/ApriSito'],
      logout: { Button: '/components/admin/PiedeMenu' },
      graphics: {
        Logo: '/components/admin/Logo',
        Icon: '/components/admin/Icon',
      },
      views: {
        dashboard: { Component: '/components/admin/Dashboard' },
        // meta.title: senza, Payload mette "Payload" nel titolo della scheda del browser
        changelog: {
          Component: '/components/admin/Changelog',
          path: '/changelog',
          meta: { title: 'Changelog' },
        },
        guida: { Component: '/components/admin/Guida', path: '/guida', meta: { title: 'Guida' } },
        // Google Drive e WordPress (prima /admin/drive, che ora rimanda qui: next.config.ts)
        integrazioni: {
          Component: '/components/admin/Drive',
          path: '/integrazioni',
          meta: { title: 'Integrazioni' },
        },
      },
    },
  },
  i18n: {
    supportedLanguages: { it },
    fallbackLanguage: 'it',
    // Correzioni alla traduzione italiana di Payload.
    translations: {
      it: {
        general: {
          edit: 'Modifica',
          // Negli elenchi: “–” al posto di “<No Ciclo>”, Sì/No al posto di Vero/Falso
          noLabel: '–',
          true: 'Sì',
          false: 'No',
          // “Creazione di un nuovo Pagina”: il nome della sezione può essere femminile
          creatingNewLabel: 'Nuovo elemento: {{label}}',
        },
        authentication: { login: 'Accedi' },
        version: { saveDraft: 'Salva bozza' },
      },
    },
  },
  collections: [
    Pagine,
    Avvisi,
    Domande,
    Pubblicazioni,
    Mostre,
    Opere,
    Corsi,
    Docenti,
    Dottorandi,
    Tesi,
    Calendari,
    Scuole,
    FinestreIscrizione,
    IscrizioniCorsi,
    Appelli,
    IscrizioniEsami,
    ProfiliStudio,
    PrenotazioniSegreteria,
    Albo,
    Trasparenza,
    Media,
    Users,
    EmailInviate,
    RegistroAttivita,
    CodiciEmail,
    Segnalazioni,
    AllegatiSegnalazioni,
  ],
  globals: [
    Navigazione,
    Home,
    OrariPinacoteca,
    SportelloSegreteria,
    RegoleIscrizioni,
    ArchivioTesi,
    ModuliContatto,
    AccountStudenti,
    DriveConnessione,
    EsitiImportazione,
  ],
  endpoints: [
    ...endpointsDrive,
    ...endpointsWp,
    ...endpointsConsegnaTesi,
    ...endpointsAccountStudenti,
  ],
  editor,
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  email: adattatoreEmail(),
  // Tetto per tutti, admin compresi: i file arrivano in memoria e il server ha 512 MB.
  // Il limite più basso per chi non è admin è in Media (src/lib/limiti-upload.ts).
  upload: { limits: { fileSize: LIMITE_ASSOLUTO_BYTE }, abortOnLimit: true },
  cors: process.env.NEXT_PUBLIC_SERVER_URL ? [process.env.NEXT_PUBLIC_SERVER_URL] : [],
  csrf: process.env.NEXT_PUBLIC_SERVER_URL ? [process.env.NEXT_PUBLIC_SERVER_URL] : [],
  graphQL: { disable: true },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    // In sviluppo lo schema si allinea da solo; in produzione si applicano solo le migrazioni.
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
    // DATABASE_PUSH=false quando lo schema deve venire solo dalle migrazioni (es. test e2e).
    push: process.env.DATABASE_PUSH !== 'false',
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  // Anteprima online: al primo avvio carica i contenuti demo se il database è vuoto.
  onInit: async (payload) => {
    // Registro email: a ogni avvio via le voci più vecchie di 30 giorni
    void puliziaRegistroEmail(payload).catch((e) =>
      payload.logger.error(`Pulizia registro email non riuscita: ${(e as Error).message}`),
    )
    // Sportello: prenotazioni di oltre 12 mesi fa e codici scaduti (informativa privacy)
    void puliziaSportello(payload).catch((e) =>
      payload.logger.error(`Pulizia sportello non riuscita: ${(e as Error).message}`),
    )
    // Segnalazioni chiuse da più di 12 mesi: via, con gli screenshot
    void puliziaSegnalazioni(payload).catch((e) =>
      payload.logger.error(`Pulizia segnalazioni non riuscita: ${(e as Error).message}`),
    )
    if (process.env.SEED_DEMO !== 'true') return
    await seedDemo(payload)
    await seedCorsi(payload)
    await rimuoviDocenti(payload)
    await correggiFacciata(payload)
    await importaCalendari(payload)
    await aggiornaLinkCalendari(payload)
    await aggiornaLinkPagine(payload)
    // Dopo le pagine: toglie i vecchi profili dei dottorandi importati come sottopagine
    void importaPagineWp(payload)
      .then(() => importaDottorandiWp(payload))
      .then(() => completaSommariPagine(payload))
      .then(() => completaDipartimentiScuole(payload))
      .then(() => importaAlbertinaPress(payload))
      .then(() => affidaBiblioteca(payload))
      // Link a WordPress rimasti nelle pagine, poi il riallineamento richiesto (VERSIONE_PAGINE)
      .then(() => correggiLinkWpPagine(payload))
      .then(() => aggiornaPagineWp(payload))
      .then(() => creaPagineNuove(payload))
      // Prime domande frequenti e voce nel menu (2026-12-23)
      .then(() => creaDomande(payload))
      .then(() => convertiAvvisiAmmissioni(payload))
      // Dopo tutto il resto: le correzioni della revisione di Fede (2026-11-18)
      .then(() => correzioniRevisione(payload))
      // Albo, Trasparenza e avvisi, se Fede ha chiesto una sincronizzazione (RICHIESTA_CONTENUTI)
      .then(() => sincronizzaContenutiSuRichiesta(payload))
      // Bando del XLII ciclo nella pagina Dottorati (modificata nel pannello, 2026-12-22)
      .then(() => aggiornaBandoDottorati(payload))
      // PDF non più esistenti nemmeno su WordPress: documento in vigore (2026-12-22)
      .then(() => correggiLinkMortiWp(payload))
      // Informativa privacy e Cookie policy della nuova piattaforma (2026-12-22)
      .then(() => aggiornaInformative(payload))
      // Dichiarazione e Segnalazioni di accessibilità (2026-12-22)
      .then(() => aggiornaAccessibilita(payload))
      // Pagina Tesi: consegna online al posto del vecchio form (2026-12-23)
      .then(() => aggiornaPaginaTesi(payload))
      // Per ultimo: i link salvati con i vecchi indirizzi passano a quelli per sezione
      .then(() => aggiornaPermalink(payload))
      // Isidata: i link salvati con i vecchi server (servizi2, servizi13) passano a servizi1
      .then(() => aggiornaLinkIsidata(payload))
      // Voce Archivio tesi sotto Studente solo se l'archivio è aperto; supervisori iniziali
      .then(() => allineaVoceArchivioTesi(payload))
      .then(() => supervisoriTesiIniziali(payload))
      .catch((e) =>
        payload.logger.error(`Importazione pagine non riuscita: ${(e as Error).message}`),
      )
    void importaPinacoteca(payload).catch((e) =>
      payload.logger.error(`Importazione Pinacoteca non riuscita: ${(e as Error).message}`),
    )
    void importaTrasparenzaWp(payload)
      .then(() => importaAlboWp(payload))
      // Dopo l'Albo (che ne ha molti): riscrive i titoli maiuscoli già salvati
      .then(() => correggiTitoliMaiuscoli(payload))
      .catch((e) =>
        payload.logger.error(
          `Importazione albo e trasparenza non riuscita: ${(e as Error).message}`,
        ),
      )
    // Dopo i profili docenti: i coordinatori delle scuole si collegano per email
    void importaDocentiWp(payload)
      .then(() => importaContenutiScuole(payload))
      .catch((e) =>
        payload.logger.error(`Importazione profili docenti non riuscita: ${(e as Error).message}`),
      )
      // Gli avvisi del sito attuale sono più di mille: si importano in background, senza ritardare
      // l'avvio (l'hosting controlla /salute dopo pochi secondi). Dopo i docenti, che li firmano.
      .then(() => importaAvvisiWp(payload))
      .catch((e) =>
        payload.logger.error(`Importazione avvisi non riuscita: ${(e as Error).message}`),
      )
  },
  plugins: [
    // Tetto alle letture dalle API e bozze precedenti solo per il pannello
    difeseApi(),
    // Chi ha creato, modificato o eliminato cosa nel pannello (src/lib/registro)
    registroAttivita(),
    // File caricati su Google Drive (vedi src/lib/drive/). Senza le variabili di Drive il plugin
    // è spento ma il campo driveFileId resta, così il database è uguale ovunque.
    cloudStoragePlugin({
      enabled: driveConfigurato(),
      alwaysInsertFields: true,
      // Anche i PDF dell'archivio tesi: il sito li serve solo a chi ha accesso (src/access/tesi.ts)
      collections: { media: { adapter: adattatoreDrive }, tesi: { adapter: adattatoreDrive } },
    }),
  ],
})

export default config.then(chiudiBlocchiDocumenti)
