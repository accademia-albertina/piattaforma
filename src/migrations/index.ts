import * as migration_20261020_155718_iniziale from './20261020_155718_iniziale'
import * as migration_20261021_140338_avvisi from './20261021_140338_avvisi'
import * as migration_20261021_144732_avvisi_immagine from './20261021_144732_avvisi_immagine'
import * as migration_20261022_164339_pagine from './20261022_164339_pagine'
import * as migration_20261022_170417_menu_e_etichette from './20261022_170417_menu_e_etichette'
import * as migration_20261023_083849_corsi_docenti from './20261023_083849_corsi_docenti'
import * as migration_20261105_071837_calendari from './20261105_071837_calendari'
import * as migration_20261105_081212_albo_trasparenza from './20261105_081212_albo_trasparenza'
import * as migration_20261105_132425_dottorandi from './20261105_132425_dottorandi'
import * as migration_20261105_165306_media_alt_facoltativo from './20261105_165306_media_alt_facoltativo'
import * as migration_20261105_170559_scuole_dipartimento_immagine from './20261105_170559_scuole_dipartimento_immagine'
import * as migration_20261105_234342_albertina_press from './20261105_234342_albertina_press'
import * as migration_20261106_000151_ruolo_biblioteca from './20261106_000151_ruolo_biblioteca'
import * as migration_20261106_082749_pagine_scuole from './20261106_082749_pagine_scuole'
import * as migration_20261106_115509_ruoli_pannello from './20261106_115509_ruoli_pannello'
import * as migration_20261106_144426_iscrizioni_corsi from './20261106_144426_iscrizioni_corsi'
import * as migration_20261106_154742_appelli_esami from './20261106_154742_appelli_esami'
import * as migration_20261113_105519_drive_file from './20261113_105519_drive_file'
import * as migration_20261113_141554_terminologia_lauree from './20261113_141554_terminologia_lauree'
import * as migration_20261113_151332_registro_email from './20261113_151332_registro_email'
import * as migration_20261113_153457_registro_attivita from './20261113_153457_registro_attivita'
import * as migration_20261113_162527_media_wordpress from './20261113_162527_media_wordpress'
import * as migration_20261114_113913_provenienza_wp_contenuti from './20261114_113913_provenienza_wp_contenuti'
import * as migration_20261118_090022_esiti_importazione from './20261118_090022_esiti_importazione'
import * as migration_20261118_103717_registro_operazioni from './20261118_103717_registro_operazioni'
import * as migration_20261118_140434_pagine_wp_documento from './20261118_140434_pagine_wp_documento'
import * as migration_20261118_141711_home_modificabile from './20261118_141711_home_modificabile'
import * as migration_20261118_145945_guida_studenti from './20261118_145945_guida_studenti'
import * as migration_20261118_190532_blocchi_mappa_fascia from './20261118_190532_blocchi_mappa_fascia'
import * as migration_20261118_203542_account_di_prova from './20261118_203542_account_di_prova'
import * as migration_20261118_235858_prenotazioni_segreteria from './20261118_235858_prenotazioni_segreteria'
import * as migration_20261119_072115_sportello_preavviso from './20261119_072115_sportello_preavviso'
import * as migration_20261119_105554_avvisi_ammissioni from './20261119_105554_avvisi_ammissioni'
import * as migration_20261221_202255_offerta_formativa from './20261221_202255_offerta_formativa'
import * as migration_20261222_143930_piano_studi from './20261222_143930_piano_studi'
import * as migration_20261222_150437_archivio_tesi from './20261222_150437_archivio_tesi'
import * as migration_20261222_152319_contatti_segnalazioni from './20261222_152319_contatti_segnalazioni'
import * as migration_20261222_155239_informative_cookie from './20261222_155239_informative_cookie'
import * as migration_20261222_160819_import_tesi from './20261222_160819_import_tesi'
import * as migration_20261222_210840_archivio_supervisori from './20261222_210840_archivio_supervisori'
import * as migration_20261222_211000_maiuscolo_tesi from './20261222_211000_maiuscolo_tesi'
import * as migration_20261222_213149_consegna_tesi from './20261222_213149_consegna_tesi'
import * as migration_20261223_012451_contatti_sedi_recapiti from './20261223_012451_contatti_sedi_recapiti'
import * as migration_20261223_082000_relatori_tesi from './20261223_082000_relatori_tesi'
import * as migration_20261223_082119_account_studenti from './20261223_082119_account_studenti'
import * as migration_20261223_090422_domande_frequenti from './20261223_090422_domande_frequenti'
import * as migration_20261223_160827_pinacoteca from './20261223_160827_pinacoteca'
import * as migration_20261227_111523_testo_home from './20261227_111523_testo_home'
import * as migration_20261227_111831_firma_avvisi from './20261227_111831_firma_avvisi'
import * as migration_20261227_112500_firma_avvisi_dati from './20261227_112500_firma_avvisi_dati'
import * as migration_20261227_124500_firma_segreteria from './20261227_124500_firma_segreteria'
import * as migration_20261227_125637_ruolo_consulta from './20261227_125637_ruolo_consulta'
import * as migration_20261227_125700_pagina_consulta from './20261227_125700_pagina_consulta'

export const migrations = [
  {
    up: migration_20261020_155718_iniziale.up,
    down: migration_20261020_155718_iniziale.down,
    name: '20261020_155718_iniziale',
  },
  {
    up: migration_20261021_140338_avvisi.up,
    down: migration_20261021_140338_avvisi.down,
    name: '20261021_140338_avvisi',
  },
  {
    up: migration_20261021_144732_avvisi_immagine.up,
    down: migration_20261021_144732_avvisi_immagine.down,
    name: '20261021_144732_avvisi_immagine',
  },
  {
    up: migration_20261022_164339_pagine.up,
    down: migration_20261022_164339_pagine.down,
    name: '20261022_164339_pagine',
  },
  {
    up: migration_20261022_170417_menu_e_etichette.up,
    down: migration_20261022_170417_menu_e_etichette.down,
    name: '20261022_170417_menu_e_etichette',
  },
  {
    up: migration_20261023_083849_corsi_docenti.up,
    down: migration_20261023_083849_corsi_docenti.down,
    name: '20261023_083849_corsi_docenti',
  },
  {
    up: migration_20261105_071837_calendari.up,
    down: migration_20261105_071837_calendari.down,
    name: '20261105_071837_calendari',
  },
  {
    up: migration_20261105_081212_albo_trasparenza.up,
    down: migration_20261105_081212_albo_trasparenza.down,
    name: '20261105_081212_albo_trasparenza',
  },
  {
    up: migration_20261105_132425_dottorandi.up,
    down: migration_20261105_132425_dottorandi.down,
    name: '20261105_132425_dottorandi',
  },
  {
    up: migration_20261105_165306_media_alt_facoltativo.up,
    down: migration_20261105_165306_media_alt_facoltativo.down,
    name: '20261105_165306_media_alt_facoltativo',
  },
  {
    up: migration_20261105_170559_scuole_dipartimento_immagine.up,
    down: migration_20261105_170559_scuole_dipartimento_immagine.down,
    name: '20261105_170559_scuole_dipartimento_immagine',
  },
  {
    up: migration_20261105_234342_albertina_press.up,
    down: migration_20261105_234342_albertina_press.down,
    name: '20261105_234342_albertina_press',
  },
  {
    up: migration_20261106_000151_ruolo_biblioteca.up,
    down: migration_20261106_000151_ruolo_biblioteca.down,
    name: '20261106_000151_ruolo_biblioteca',
  },
  {
    up: migration_20261106_082749_pagine_scuole.up,
    down: migration_20261106_082749_pagine_scuole.down,
    name: '20261106_082749_pagine_scuole',
  },
  {
    up: migration_20261106_115509_ruoli_pannello.up,
    down: migration_20261106_115509_ruoli_pannello.down,
    name: '20261106_115509_ruoli_pannello',
  },
  {
    up: migration_20261106_144426_iscrizioni_corsi.up,
    down: migration_20261106_144426_iscrizioni_corsi.down,
    name: '20261106_144426_iscrizioni_corsi',
  },
  {
    up: migration_20261106_154742_appelli_esami.up,
    down: migration_20261106_154742_appelli_esami.down,
    name: '20261106_154742_appelli_esami',
  },
  {
    up: migration_20261113_105519_drive_file.up,
    down: migration_20261113_105519_drive_file.down,
    name: '20261113_105519_drive_file',
  },
  {
    up: migration_20261113_141554_terminologia_lauree.up,
    down: migration_20261113_141554_terminologia_lauree.down,
    name: '20261113_141554_terminologia_lauree',
  },
  {
    up: migration_20261113_151332_registro_email.up,
    down: migration_20261113_151332_registro_email.down,
    name: '20261113_151332_registro_email',
  },
  {
    up: migration_20261113_153457_registro_attivita.up,
    down: migration_20261113_153457_registro_attivita.down,
    name: '20261113_153457_registro_attivita',
  },
  {
    up: migration_20261113_162527_media_wordpress.up,
    down: migration_20261113_162527_media_wordpress.down,
    name: '20261113_162527_media_wordpress',
  },
  {
    up: migration_20261114_113913_provenienza_wp_contenuti.up,
    down: migration_20261114_113913_provenienza_wp_contenuti.down,
    name: '20261114_113913_provenienza_wp_contenuti',
  },
  {
    up: migration_20261118_090022_esiti_importazione.up,
    down: migration_20261118_090022_esiti_importazione.down,
    name: '20261118_090022_esiti_importazione',
  },
  {
    up: migration_20261118_103717_registro_operazioni.up,
    down: migration_20261118_103717_registro_operazioni.down,
    name: '20261118_103717_registro_operazioni',
  },
  {
    up: migration_20261118_140434_pagine_wp_documento.up,
    down: migration_20261118_140434_pagine_wp_documento.down,
    name: '20261118_140434_pagine_wp_documento',
  },
  {
    up: migration_20261118_141711_home_modificabile.up,
    down: migration_20261118_141711_home_modificabile.down,
    name: '20261118_141711_home_modificabile',
  },
  {
    up: migration_20261118_145945_guida_studenti.up,
    down: migration_20261118_145945_guida_studenti.down,
    name: '20261118_145945_guida_studenti',
  },
  {
    up: migration_20261118_190532_blocchi_mappa_fascia.up,
    down: migration_20261118_190532_blocchi_mappa_fascia.down,
    name: '20261118_190532_blocchi_mappa_fascia',
  },
  {
    up: migration_20261118_203542_account_di_prova.up,
    down: migration_20261118_203542_account_di_prova.down,
    name: '20261118_203542_account_di_prova',
  },
  {
    up: migration_20261118_235858_prenotazioni_segreteria.up,
    down: migration_20261118_235858_prenotazioni_segreteria.down,
    name: '20261118_235858_prenotazioni_segreteria',
  },
  {
    up: migration_20261119_072115_sportello_preavviso.up,
    down: migration_20261119_072115_sportello_preavviso.down,
    name: '20261119_072115_sportello_preavviso',
  },
  {
    up: migration_20261119_105554_avvisi_ammissioni.up,
    down: migration_20261119_105554_avvisi_ammissioni.down,
    name: '20261119_105554_avvisi_ammissioni',
  },
  {
    up: migration_20261221_202255_offerta_formativa.up,
    down: migration_20261221_202255_offerta_formativa.down,
    name: '20261221_202255_offerta_formativa',
  },
  {
    up: migration_20261222_143930_piano_studi.up,
    down: migration_20261222_143930_piano_studi.down,
    name: '20261222_143930_piano_studi',
  },
  {
    up: migration_20261222_150437_archivio_tesi.up,
    down: migration_20261222_150437_archivio_tesi.down,
    name: '20261222_150437_archivio_tesi',
  },
  {
    up: migration_20261222_152319_contatti_segnalazioni.up,
    down: migration_20261222_152319_contatti_segnalazioni.down,
    name: '20261222_152319_contatti_segnalazioni',
  },
  {
    up: migration_20261222_155239_informative_cookie.up,
    down: migration_20261222_155239_informative_cookie.down,
    name: '20261222_155239_informative_cookie',
  },
  {
    up: migration_20261222_160819_import_tesi.up,
    down: migration_20261222_160819_import_tesi.down,
    name: '20261222_160819_import_tesi',
  },
  {
    up: migration_20261222_210840_archivio_supervisori.up,
    down: migration_20261222_210840_archivio_supervisori.down,
    name: '20261222_210840_archivio_supervisori',
  },
  {
    up: migration_20261222_211000_maiuscolo_tesi.up,
    down: migration_20261222_211000_maiuscolo_tesi.down,
    name: '20261222_211000_maiuscolo_tesi',
  },
  {
    up: migration_20261222_213149_consegna_tesi.up,
    down: migration_20261222_213149_consegna_tesi.down,
    name: '20261222_213149_consegna_tesi',
  },
  {
    up: migration_20261223_012451_contatti_sedi_recapiti.up,
    down: migration_20261223_012451_contatti_sedi_recapiti.down,
    name: '20261223_012451_contatti_sedi_recapiti',
  },
  {
    up: migration_20261223_082000_relatori_tesi.up,
    down: migration_20261223_082000_relatori_tesi.down,
    name: '20261223_082000_relatori_tesi',
  },
  {
    up: migration_20261223_082119_account_studenti.up,
    down: migration_20261223_082119_account_studenti.down,
    name: '20261223_082119_account_studenti',
  },
  {
    up: migration_20261223_090422_domande_frequenti.up,
    down: migration_20261223_090422_domande_frequenti.down,
    name: '20261223_090422_domande_frequenti',
  },
  {
    up: migration_20261223_160827_pinacoteca.up,
    down: migration_20261223_160827_pinacoteca.down,
    name: '20261223_160827_pinacoteca',
  },
  {
    up: migration_20261227_111523_testo_home.up,
    down: migration_20261227_111523_testo_home.down,
    name: '20261227_111523_testo_home',
  },
  {
    up: migration_20261227_111831_firma_avvisi.up,
    down: migration_20261227_111831_firma_avvisi.down,
    name: '20261227_111831_firma_avvisi',
  },
  {
    up: migration_20261227_112500_firma_avvisi_dati.up,
    down: migration_20261227_112500_firma_avvisi_dati.down,
    name: '20261227_112500_firma_avvisi_dati',
  },
  {
    up: migration_20261227_124500_firma_segreteria.up,
    down: migration_20261227_124500_firma_segreteria.down,
    name: '20261227_124500_firma_segreteria',
  },
  {
    up: migration_20261227_125637_ruolo_consulta.up,
    down: migration_20261227_125637_ruolo_consulta.down,
    name: '20261227_125637_ruolo_consulta',
  },
  {
    up: migration_20261227_125700_pagina_consulta.up,
    down: migration_20261227_125700_pagina_consulta.down,
    name: '20261227_125700_pagina_consulta',
  },
]
