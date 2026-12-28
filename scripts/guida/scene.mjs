// Scene della Guida del pannello: una schermata per ogni voce (o più, con suffisso -2, -3).
// `id` = id della guida in src/content/guide.ts (+ eventuale suffisso); `segni` = riquadri
// numerati: `n` è il numero del passo della guida a cui si riferisce il riquadro.
// `sel` è un selettore CSS (più elementi = un solo riquadro che li contiene) o una funzione
// (page) => Locator. Per i campi basta `#field-<nome>`: il riquadro prende tutto il campo.

const scheda = (testo) => (page) => page.locator('.tabs-field__tab-button', { hasText: testo })
const linguetta = (testo) => (page) => page.locator('.doc-tab', { hasText: testo })
const apriScheda = (testo) => async (page) => {
  await scheda(testo)(page).first().click()
  await page.waitForTimeout(300)
}
const schedaSezione = (titolo) => (page) =>
  page.locator('section > ul > li', {
    has: page.getByRole('heading', { level: 3, name: titolo, exact: true }),
  })
const primo =
  (collezione, filtro = '') =>
  async ({ api }) => {
    const { docs } = await api(`/${collezione}?limit=1&depth=0&sort=-updatedAt${filtro}`)
    return `/admin/collections/${collezione}/${docs[0].id}`
  }

export const SCENE = [
  {
    id: 'primi-passi',
    ruolo: 'redazione',
    url: '/admin',
    menu: true,
    // Con il menu aperto sotto i 1280 px Payload nasconde le icone in alto a destra
    larghezza: 1280,
    altezza: 760,
    segni: [
      { n: 2, sel: 'aside.nav .nav-group' },
      { n: 3, sel: 'section[aria-labelledby="azioni-rapide"]' },
      { n: 4, sel: '.piede-menu' },
      { n: 5, sel: '.azione-header, .app-header__account' },
    ],
  },
  {
    id: 'bozze',
    ruolo: 'redazione',
    url: async (contesto) => `/admin/collections/avvisi/${await avvisoDellaRedazione(contesto)}`,
    // Una modifica non salvata, così i pulsanti sono attivi come quando si lavora
    prima: async (page) => {
      await page.fill('#field-sommario', 'Sommario di prova.')
    },
    segni: [
      { n: 1, sel: '#action-save-draft' },
      { n: 2, sel: '#action-save' },
      { n: 3, sel: linguetta('Versioni') },
    ],
  },
  {
    id: 'avvisi',
    ruolo: 'redazione',
    url: '/admin/collections/avvisi/create',
    segni: [
      { n: 2, sel: '#field-titolo, #field-sommario' },
      { n: 3, sel: '#field-categorie, #field-scuole' },
      { n: 4, sel: '#field-immagine, .rich-text-lexical' },
      { n: 5, sel: ['#field-pubblicatoIl', '#action-save'] },
    ],
  },
  {
    id: 'file',
    ruolo: 'redazione',
    url: '/admin/collections/media/create',
    segni: [
      { n: 1, sel: '.dropzone, .file-field__upload' },
      { n: 2, sel: '#field-alt' },
    ],
  },
  {
    id: 'profilo',
    ruolo: 'docente',
    url: ({ docente }) => `/admin/collections/docenti/${docente.idDocente}`,
    prima: async (page) => {
      await page.locator('#field-foto').scrollIntoViewIfNeeded()
      await page.mouse.wheel(0, -120)
    },
    segni: [
      { n: 2, sel: '#field-foto, #field-ricevimento' },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'corsi-docente',
    ruolo: 'docente',
    url: ({ docente }) => `/admin/collections/corsi/${docente.idCorso}`,
    prima: apriScheda('Programma'),
    segni: [
      { n: 2, sel: scheda('Programma') },
      { n: 3, sel: scheda('Orari') },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'iscritti',
    ruolo: 'docente',
    url: ({ docente }) => `/admin/collections/corsi/${docente.idCorso}`,
    prima: apriScheda('Iscritti'),
    segni: [
      { n: 1, sel: scheda('Iscritti') },
      { n: 2, sel: '#field-prorogaIscrizioni' },
      { n: 3, sel: (page) => page.getByText('Scarica l’elenco') },
    ],
  },
  {
    id: 'corsi-docenti',
    ruolo: 'vicedirezione',
    url: primo('corsi', '&where[docenti][exists]=true'),
    segni: [
      { n: 1, sel: ['#field-titolo', '#field-livelli, #field-annoAccademico'] },
      { n: 2, sel: '#field-docenti' },
    ],
  },
  {
    id: 'pagine',
    ruolo: 'redazione',
    url: primo('pagine'),
    segni: [
      { n: 2, sel: '#field-blocchi .blocks-field__header, #field-blocchi .blocks-field__row' },
      { n: 3, sel: '#field-genitore' },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'calendari',
    ruolo: 'segreteria',
    url: primo('calendari'),
    segni: [
      { n: 3, sel: ['#field-avvertenze', '#field-pdf'] },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'calendari-2',
    ruolo: 'segreteria',
    url: primo('calendari'),
    prima: async (page) => {
      await page
        .locator('.tabella-calendario')
        .first()
        .evaluate((el) => el.scrollIntoView())
      await page.mouse.wheel(0, -160)
    },
    segni: [{ n: 2, sel: '.tabella-calendario' }],
  },
  {
    id: 'finestre',
    ruolo: 'segreteria',
    url: '/admin/collections/finestre-iscrizione/create',
    segni: [
      { n: 2, sel: '#field-tipo, #field-annoAccademico, #field-periodo' },
      { n: 3, sel: ['#field-apertura, #field-chiusura', '#action-save'] },
    ],
  },
  {
    id: 'appelli',
    ruolo: 'segreteria',
    url: '/admin/collections/appelli/create',
    segni: [
      {
        n: 2,
        sel: '#field-corso, #field-annoAccademico, #field-sessione, #field-data, #field-ora, #field-aula, #field-commissione',
      },
      { n: 3, sel: '#field-livelli' },
    ],
  },
  {
    id: 'sportello',
    ruolo: 'segreteria',
    url: async (contesto) =>
      `/admin/collections/prenotazioni-segreteria?giorno=${await preparaSportello(contesto)}`,
    altezza: 820,
    segni: [
      {
        n: 1,
        sel: (page) => page.locator('table').first().locator('thead, tbody tr:nth-child(-n+3)'),
      },
      { n: 2, sel: 'nav[aria-label="Vista"], nav[aria-label="Scegli il periodo"]' },
      {
        n: 3,
        sel: (page) =>
          page
            .locator('table tbody tr')
            .first()
            .locator('.azioni-appuntamento__pulsanti button')
            .filter({ hasNotText: 'Annulla' }),
      },
      {
        n: 4,
        sel: (page) =>
          page.locator('table tbody tr').first().getByRole('button', { name: 'Annulla…' }),
      },
      { n: 5, sel: (page) => page.getByRole('button', { name: 'Stampa' }) },
    ],
  },
  {
    id: 'sportello-orari',
    ruolo: 'segreteria',
    url: '/admin/globals/sportello-segreteria',
    altezza: 820,
    // Payload ricorda l'ultima scheda aperta: si riparte da “Orari”
    prima: apriScheda('Orari'),
    segni: [
      { n: 2, sel: '#field-durataTurno, #field-giorniPrenotabili, #field-orari, #field-aperture' },
      { n: 3, sel: scheda('Chiusure') },
      { n: 4, sel: scheda('Documenti') },
      { n: 5, sel: '#action-save' },
    ],
  },
  {
    id: 'sportello-orari-2',
    ruolo: 'segreteria',
    url: '/admin/globals/sportello-segreteria',
    altezza: 820,
    // Righe chiuse: si leggono le etichette (giorno, ore, motivo) una sotto l'altra
    prima: async (page) => {
      await apriScheda('Chiusure')(page)
      const comprimi = page
        .locator('#field-chiusure')
        .getByRole('button', { name: 'Comprimi tutto' })
      if (await comprimi.count()) await comprimi.first().click()
      await page.waitForTimeout(300)
    },
    segni: [
      {
        n: 3,
        sel: (page) =>
          page.locator(
            '#field-chiusure .array-field__header, #field-chiusure .array-field__draggable-rows > *:nth-child(-n+6)',
          ),
      },
    ],
  },
  {
    id: 'albo',
    ruolo: 'amministrativo',
    url: '/admin/collections/albo/create',
    segni: [
      { n: 1, sel: '#field-titolo, #field-sezione, #field-pubblicatoIl' },
      { n: 2, sel: '#field-documenti' },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'press',
    ruolo: 'biblioteca',
    url: '/admin/collections/pubblicazioni/create',
    segni: [
      { n: 1, sel: '#field-titolo, #field-autori, #field-copertina, #field-descrizione' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'pinacoteca',
    ruolo: 'pinacoteca',
    url: '/admin',
    altezza: 860,
    segni: [
      { n: 1, sel: schedaSezione('Mostre ed eventi') },
      { n: 2, sel: schedaSezione('Opere') },
      { n: 3, sel: schedaSezione('Orari e prezzi') },
      { n: 4, sel: schedaSezione('File e immagini') },
    ],
  },
  {
    id: 'mostre',
    ruolo: 'pinacoteca',
    url: '/admin/collections/mostre/create',
    altezza: 860,
    segni: [
      { n: 1, sel: '#field-tipo' },
      { n: 2, sel: '#field-titolo, #field-sommario' },
      { n: 3, sel: '#field-immagine, .rich-text-lexical' },
      { n: 4, sel: '#field-inizio, #field-fine' },
      { n: 5, sel: '#action-save' },
    ],
  },
  {
    id: 'opere',
    ruolo: 'pinacoteca',
    url: async ({ api }) => {
      const { docs } = await api('/opere?limit=1&depth=0&sort=ordine')
      return `/admin/collections/opere/${docs[0].id}`
    },
    altezza: 860,
    segni: [
      { n: 2, sel: '#dipinti-row-0' },
      { n: 4, sel: '#field-inHome, #field-ordine' },
      { n: 5, sel: '#action-save' },
    ],
  },
  {
    id: 'pinacoteca-immagini',
    ruolo: 'pinacoteca',
    url: primo('media', '&where[filename][like]=pinacoteca-lippi'),
    segni: [
      { n: 1, sel: '.file-field' },
      { n: 2, sel: '#field-alt' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'orari-pinacoteca',
    ruolo: 'pinacoteca',
    url: '/admin/globals/orari-pinacoteca',
    prima: apriScheda('Biglietti'),
    segni: [
      { n: 1, sel: '.tabs-field__tabs' },
      { n: 2, sel: '#field-intero, #field-ridotto, #field-scuole' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'scuole',
    ruolo: 'vicedirezione',
    url: primo('scuole'),
    segni: [
      { n: 1, sel: scheda('Scuola') },
      {
        n: 2,
        sel: (page) => page.locator('.tabs-field__tab-button').filter({ hasText: /^Laurea/ }),
      },
      { n: 3, sel: scheda('Persone') },
    ],
  },
  {
    id: 'utenti',
    ruolo: 'admin',
    url: '/admin',
    prima: async (page, { account }) => {
      await account('nuovo')
      await page.reload()
      await page.waitForLoadState('networkidle')
    },
    segni: [{ n: 1, sel: 'section[aria-labelledby="da-abilitare"]' }],
  },
  {
    id: 'utenti-2',
    ruolo: 'admin',
    url: async ({ api }) => {
      const { docs } = await api(
        '/users?where[email][equals]=mario.rossi%40albertina.academy&depth=0',
      )
      return `/admin/collections/users/${docs[0].id}`
    },
    segni: [{ n: 2, sel: ['#field-roles', '#action-save'] }],
  },
  {
    id: 'esami-docente',
    ruolo: 'docente',
    url: async ({ api, docente }) =>
      `/admin/collections/appelli/${await appelloDelCorso(api, docente.idCorso)}`,
    altezza: 860,
    prima: async (page) => {
      await page.locator('#field-prorogaIscrizioni').scrollIntoViewIfNeeded()
      await page.mouse.wheel(0, 400)
    },
    segni: [
      { n: 1, sel: '#field-iscritti' },
      { n: 3, sel: '#field-prorogaIscrizioni' },
      { n: 4, sel: (page) => page.getByText('Scarica l’elenco') },
    ],
  },
  {
    id: 'profili-studio',
    ruolo: 'segreteria',
    url: async (contesto) => `/admin/collections/profili-studio/${await profiloDiProva(contesto)}`,
    altezza: 900,
    segni: [
      { n: 2, sel: '#field-scuola, #field-indirizzo, #field-immatricolazione' },
      { n: 3, sel: '#field-deroghe' },
      { n: 4, sel: '#field-esameAScelta' },
      { n: 5, sel: '#field-compilatoDallaSegreteria' },
    ],
  },
  {
    id: 'trasparenza',
    ruolo: 'amministrativo',
    url: primo('trasparenza', '&where[titolo][equals]=Bilancio%202026'),
    segni: [
      { n: 2, sel: '#field-testo, #field-documenti' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'domande',
    ruolo: 'segreteria',
    url: '/admin/collections/domande/create',
    altezza: 860,
    segni: [
      { n: 1, sel: '#field-domanda' },
      { n: 2, sel: '.rich-text-lexical' },
      { n: 3, sel: '#field-altreParole' },
      { n: 4, sel: ['#field-argomento, #field-ordine', '#action-save'] },
    ],
  },
  {
    id: 'tesi',
    ruolo: 'supervisore',
    url: '/admin/collections/tesi/create',
    altezza: 900,
    segni: [
      { n: 1, sel: '.file-field' },
      { n: 2, sel: '#field-titolo, #field-autore, #field-scuola, #field-livello' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'home',
    ruolo: 'admin',
    url: '/admin/globals/home',
    prima: apriScheda('Accessi rapidi'),
    segni: [
      { n: 2, sel: '.tabs-field__tabs' },
      { n: 3, sel: '#field-accessiTitolo, #field-accessiTesto' },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'profilo-dottorando',
    ruolo: 'dottorando',
    url: async (contesto) => `/admin/collections/dottorandi/${await dottorandoDiProva(contesto)}`,
    altezza: 900,
    segni: [
      { n: 2, sel: '#field-foto, #field-titoloProgetto, .rich-text-lexical' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'dottorandi',
    ruolo: 'vicedirezione',
    url: async (contesto) => `/admin/collections/dottorandi/${await dottorandoDiProva(contesto)}`,
    altezza: 900,
    segni: [
      {
        n: 1,
        sel: ['#field-ciclo, #field-curriculum, #field-supervisor', '#field-titoloProgetto'],
      },
      { n: 2, sel: '#field-email' },
      { n: 3, sel: '#field-attivo' },
    ],
  },
  {
    id: 'regole-iscrizioni',
    ruolo: 'admin',
    url: '/admin/globals/regole-iscrizioni',
    altezza: 560,
    segni: [
      { n: 2, sel: '#field-controlloPiano' },
      { n: 3, sel: '#action-save' },
    ],
  },
  {
    id: 'account-studenti',
    ruolo: 'admin',
    url: '/admin/globals/account-studenti',
    altezza: 980,
    prima: async (page) => {
      await page.locator('#account-scaduti').waitFor()
    },
    segni: [
      { n: 1, sel: '#field-scadenzaAttiva' },
      { n: 2, sel: '#field-cancellazioneAttiva' },
      { n: 3, sel: '#action-save' },
      { n: 4, sel: '.account-studenti' },
    ],
  },
  {
    id: 'segnalazioni',
    ruolo: 'admin',
    url: async (contesto) => {
      await segnalazioniDiProva(contesto)
      return '/admin/collections/segnalazioni'
    },
    altezza: 620,
    segni: [{ n: 1, sel: '.table table' }],
  },
  {
    id: 'segnalazioni-2',
    ruolo: 'admin',
    url: async (contesto) =>
      `/admin/collections/segnalazioni/${await segnalazioniDiProva(contesto)}`,
    altezza: 860,
    segni: [
      { n: 2, sel: '#field-descrizione, #field-pagina' },
      { n: 3, sel: '#field-stato' },
      { n: 4, sel: ['#field-note', '#action-save'] },
    ],
  },
  {
    id: 'moduli-contatto',
    ruolo: 'admin',
    url: '/admin/globals/moduli-contatto',
    altezza: 860,
    segni: [
      { n: 1, sel: '#field-uffici' },
      { n: 4, sel: '#action-save' },
    ],
  },
  {
    id: 'moduli-contatto-2',
    ruolo: 'admin',
    url: '/admin/globals/moduli-contatto',
    altezza: 620,
    prima: async (page) => {
      await page.locator('#field-emailAccessibilita').scrollIntoViewIfNeeded()
      await page.mouse.wheel(0, 600)
    },
    segni: [
      { n: 2, sel: '#field-emailSegnalazioni' },
      { n: 3, sel: '#field-emailAccessibilita' },
    ],
  },
  {
    id: 'email-inviate',
    ruolo: 'admin',
    url: async (contesto) => {
      await segnalazioniDiProva(contesto)
      return '/admin/collections/email-inviate'
    },
    altezza: 620,
    // In locale la posta è spenta: si mostra l'esito che si vede sul sito
    prima: (page) =>
      page.locator('.table .cell-esito').evaluateAll((celle) => {
        for (const c of celle) c.textContent = 'Inviata'
      }),
    segni: [
      { n: 1, sel: '.list-controls' },
      { n: 2, sel: '.table .cell-esito, .table #heading-esito' },
    ],
  },
  {
    id: 'registro-attivita',
    ruolo: 'admin',
    url: '/admin/collections/registro-attivita?limit=10',
    larghezza: 1280,
    altezza: 760,
    segni: [
      { n: 1, sel: '.list-controls .search-filter' },
      { n: 2, sel: '#toggle-list-filters' },
      { n: 3, sel: '.table table' },
    ],
  },
  {
    id: 'integrazioni',
    ruolo: 'admin',
    url: '/admin/integrazioni',
    altezza: 980,
    prima: async (page) => {
      await page.locator('#wordpress').evaluate((el) => el.scrollIntoView())
      await page.mouse.wheel(0, -140)
    },
    segni: [
      { n: 2, sel: 'section[aria-labelledby="wordpress"]' },
      { n: 3, sel: 'section[aria-labelledby="contenuti-wordpress"]' },
    ],
  },
  {
    id: 'menu',
    ruolo: 'admin',
    url: '/admin/globals/navigazione',
    segni: [
      { n: 2, sel: '.tabs-field__tab-button' },
      { n: 3, sel: '#field-inEvidenza .array-field__header' },
      { n: 4, sel: '#action-save' },
    ],
  },
]

/* ---------- Dati di prova (inventati: le immagini finiscono in un repository pubblico) ---------- */

const uno = async (api, percorso) => (await api(`${percorso}&limit=1&depth=0`)).docs[0]
const utenteDi = (api, email) =>
  uno(api, `/users?where[email][equals]=${encodeURIComponent(email)}`)

/** Un avviso scritto dalla redazione di prova: quelli degli altri li modifica solo l'admin. */
async function avvisoDellaRedazione({ api }) {
  const autore = (await utenteDi(api, 'guida.redazione@albertina.academy')).id
  const esiste = await uno(api, `/avvisi?where[autore][equals]=${autore}`)
  if (esiste) return esiste.id
  const { doc } = await api('/avvisi', {
    method: 'POST',
    body: {
      titolo: 'Chiusura straordinaria della biblioteca',
      sommario: 'La biblioteca resta chiusa venerdì per l’inventario.',
      categorie: ['generali'],
      pubblicatoIl: new Date().toISOString(),
      autore,
      _status: 'published',
    },
  })
  return doc.id
}

/** Un appello del corso del docente di prova. */
async function appelloDelCorso(api, corso) {
  const c = await api(`/corsi/${corso}?depth=0`)
  const esiste = await uno(api, `/appelli?where[corso][equals]=${corso}`)
  if (esiste) return esiste.id
  const { doc } = await api('/appelli', {
    method: 'POST',
    body: {
      corso,
      annoAccademico: c.annoAccademico,
      sessione: 'invernale',
      data: new Date(Date.now() + 45 * 86400000).toISOString(),
      ora: '10:00',
      aula: 'A12',
      commissione: 'Docente del corso e due commissari',
    },
  })
  return doc.id
}

/** Il profilo di studio dello studente di prova (99999t@). */
async function profiloDiProva({ api, account }) {
  const email = '99999t@albertina.academy'
  if (!(await utenteDi(api, email))) await account('studente')
  const studente = await utenteDi(api, email)
  const esiste = await uno(api, `/profili-studio?where[studente][equals]=${studente.id}`)
  if (esiste) return esiste.id
  const scuola = await uno(api, '/scuole?where[slug][equals]=scultura')
  const { doc } = await api('/profili-studio', {
    method: 'POST',
    body: {
      studente: studente.id,
      scuola: scuola.id,
      immatricolazione: '2025/2026',
      compilatoDallaSegreteria: true,
    },
  })
  return doc.id
}

/** Un dottorando inventato, collegato all'account di prova del ruolo Dottorando. */
async function dottorandoDiProva({ api, account }) {
  const email = 'guida.dottorando@albertina.academy'
  if (!(await utenteDi(api, email))) await account('dottorando')
  const utente = await utenteDi(api, email)
  const altri = await api(`/dottorandi?where[account][equals]=${utente.id}&depth=0`)
  for (const d of altri.docs)
    if (d.email !== email)
      await api(`/dottorandi/${d.id}`, { method: 'PATCH', body: { account: null } })
  const dati = {
    nome: 'Chiara',
    cognome: 'Bianchi',
    email,
    ciclo: 'XLI',
    curriculum: 'new-media-art',
    supervisor: 'Prof. Mario Verdi (Accademia Albertina)',
    titoloProgetto: 'Archivi in movimento: immagine e memoria nelle collezioni digitali',
    account: utente.id,
  }
  const esiste = await uno(api, `/dottorandi?where[email][equals]=${encodeURIComponent(email)}`)
  if (esiste) return esiste.id
  return (await api('/dottorandi', { method: 'POST', body: dati })).doc.id
}

/** Tre segnalazioni dal modulo del sito; restituisce la più vecchia, già in lavorazione. */
let segnalazioniPronte
function segnalazioniDiProva({ api }) {
  segnalazioniPronte ??= (async () => {
    const { docs } = await api('/segnalazioni?limit=1&depth=0&sort=createdAt')
    if (docs[0]) return docs[0].id
    const voci = [
      ['link', 'Il PDF del modulo per la richiesta di certificati non si apre.', '/studente'],
      [
        'contenuto',
        'L’orario della biblioteca del venerdì non è aggiornato.',
        '/accademia/biblioteca',
      ],
      [
        'accessibilita',
        'Con il lettore di schermo non capisco a cosa serve un pulsante.',
        '/avvisi',
      ],
    ]
    for (const [tipo, descrizione, pagina] of voci)
      await api('/segnalazioni/invia', {
        method: 'POST',
        body: { tipo, descrizione, pagina, nome: 'Anna Neri', email: 'anna.neri@example.com' },
      })
    const prima = (await api('/segnalazioni?limit=1&depth=0&sort=createdAt')).docs[0]
    await api(`/segnalazioni/${prima.id}`, { method: 'PATCH', body: { stato: 'in-lavorazione' } })
    return prima.id
  })()
  return segnalazioniPronte
}

/* ---------- Sportello della segreteria ---------- */

/**
 * Qualche appuntamento nel primo giorno di apertura, per la schermata dell'elenco, e una
 * chiusura di poche ore per quella delle impostazioni. Restituisce il giorno. Non duplica.
 */
let sportelloPronto
function preparaSportello({ api }) {
  sportelloPronto ??= (async () => {
    const imp = await api('/globals/sportello-segreteria?depth=0')
    const { giorni: liberi } = await api('/prenotazioni-segreteria/disponibilita')
    const g = liberi[0]
    if (!(imp.chiusure ?? []).some((c) => c.dalle)) {
      await api('/globals/sportello-segreteria', {
        method: 'POST',
        body: {
          chiusure: [
            ...(imp.chiusure ?? []),
            {
              dal: `${liberi.at(-1).data}T12:00:00.000Z`,
              dalle: '11:00',
              alle: '12:00',
              motivo: 'Riunione di servizio',
            },
          ],
        },
      })
    }
    const persone = [
      ['Rossi', 'Marco', '23411t', '+39 333 1234567', 'Libretto'],
      ['Ferrero', 'Chiara', '22987b', '', 'Certificato sostitutivo di diploma'],
      ['Zhang', 'Wei', '23102t', '+39 344 9988776', 'Iscrizione e voti per permesso di soggiorno'],
      ['Conti', 'Luca', '', '+39 347 5551212', 'Pergamena di laurea'],
      ['Gallo', 'Sara', '21876t', '', 'Attestato 24 CFA'],
    ]
    for (const [i, [cognome, nome, matricola, telefono, documento]] of persone.entries()) {
      const t = g.turni[i * 2]
      if (!t || t.liberi < 1) continue
      await api('/prenotazioni-segreteria', {
        method: 'POST',
        body: {
          inizio: t.inizio,
          documento,
          cognome,
          nome,
          ...(matricola ? { matricola } : {}),
          ...(telefono ? { telefono } : {}),
          email: matricola
            ? `${matricola}@albertina.academy`
            : `${nome}.${cognome}@example.com`.toLowerCase(),
        },
      }).catch(() => {})
    }
    return g.data
  })()
  return sportelloPronto
}

/* ---------- Guida per gli studenti (sito pubblico) ---------- */

const giorni = (n) => new Date(Date.now() + n * 86400000).toISOString()
const CORSO_STUDENTI = 'anatomia-artistica-pittura-triennio-2026-2027'

/** Finestra di iscrizione aperta adesso (la crea o la riapre). */
async function finestraAperta(api, tipo, periodo) {
  const filtro = `where[tipo][equals]=${tipo}&where[periodo][equals]=${periodo}&where[annoAccademico][equals]=2026%2F2027`
  const { docs } = await api(`/finestre-iscrizione?${filtro}&depth=0&limit=1`)
  const date = { apertura: giorni(-1), chiusura: giorni(40) }
  if (docs[0]) await api(`/finestre-iscrizione/${docs[0].id}`, { method: 'PATCH', body: date })
  else
    await api('/finestre-iscrizione', {
      method: 'POST',
      body: { tipo, periodo, annoAccademico: '2026/2027', ...date },
    })
}

/**
 * Dati per le schermate degli studenti: iscrizioni aperte, un appello e lo studente di prova
 * iscritto al corso (serve per “La mia area”). Si può rilanciare: non duplica nulla.
 */
let studentiPronti
export function preparaStudenti({ api }) {
  studentiPronti ??= (async () => {
    await finestraAperta(api, 'corsi', 'primo')
    await finestraAperta(api, 'esami', 'invernale')
    const { docs: corsi } = await api(`/corsi?where[slug][equals]=${CORSO_STUDENTI}&depth=0`)
    const corso = corsi[0]
    const { docs: appelli } = await api(`/appelli?where[corso][equals]=${corso.id}&depth=0`)
    if (!appelli.length)
      await api('/appelli', {
        method: 'POST',
        body: {
          corso: corso.id,
          annoAccademico: '2026/2027',
          sessione: 'invernale',
          livelli: ['triennio'],
          data: giorni(30),
          ora: '10:00',
          aula: 'A12',
          commissione: 'Docente del corso e due commissari',
        },
      })
    // L'account esiste già (lo crea l'accesso della scena): qui solo lettura, perché
    // modificarlo ora chiuderebbe la sessione appena aperta
    const { docs: utenti } = await api(
      `/users?where[email][equals]=${encodeURIComponent('99999t@albertina.academy')}&depth=0`,
    )
    const { docs: iscrizioni } = await api(
      `/iscrizioni-corsi?where[corso][equals]=${corso.id}&where[studente][equals]=${utenti[0].id}&depth=0`,
    )
    if (!iscrizioni.length)
      await api('/iscrizioni-corsi', {
        method: 'POST',
        body: { corso: corso.id, studente: utenti[0].id },
      })
    return corso
  })()
  return studentiPronti
}

const conDati = (url) => async (contesto) => {
  await preparaStudenti(contesto)
  return url
}

// Scene del sito pubblico (`sito: true`): solo tema chiaro, accesso con l'API. Gli id
// sono studenti-<id della voce> di src/content/guida-studenti.ts.
SCENE.push(
  {
    id: 'studenti-accesso',
    sito: true,
    url: '/',
    altezza: 420,
    segni: [
      {
        n: 1,
        sel: (page) => page.locator('header').getByRole('link', { name: 'Accedi', exact: true }),
      },
    ],
  },
  {
    id: 'studenti-iscriversi',
    sito: true,
    ruolo: 'studente',
    url: conDati('/didattica/corsi/anatomia-artistica-2-pittura-triennio-2026-2027'),
    segni: [
      { n: 1, sel: 'nav[aria-label="Percorso"] a[href="/didattica/corsi"]' },
      { n: 2, sel: 'section[aria-labelledby^="iscrizione-corso"]' },
      { n: 3, sel: (page) => page.getByRole('button', { name: /^La mia area/ }) },
    ],
  },
  {
    id: 'studenti-annullare',
    sito: true,
    ruolo: 'studente',
    url: conDati('/la-mia-area'),
    segni: [{ n: 1, sel: '#corsi button.btn-secondario' }],
  },
  {
    id: 'studenti-esami',
    sito: true,
    ruolo: 'studente',
    url: conDati('/didattica/esami'),
    // Alta abbastanza da mostrare il primo appello senza scorrere sotto l'intestazione
    altezza: 980,
    segni: [
      { n: 1, sel: (page) => page.locator('main section[class*="giorno"]').first() },
      {
        n: 2,
        sel: (page) =>
          page
            .locator('main section[class*="giorno"]')
            .first()
            .getByRole('button', { name: 'Iscriviti all’appello' }),
      },
    ],
  },
)
