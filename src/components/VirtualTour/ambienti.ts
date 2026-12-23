/**
 * Ambienti cliccabili nel modello 3D. Le forme stanno in public/virtual-tour/modello.json, con le
 * stesse chiavi. `foto` è l'etichetta della panoramica nel tour (3DVista): il link
 * `#media-name=<etichetta>` apre il tour direttamente lì.
 */
export type Vista = 'complesso' | 0 | 1 | 2 | 3 | 4
export type Ambiente = { id: string; piano: number; nome: string; sotto?: string; foto?: string }

export const PIANI_TOUR = [
  'Piano terra',
  'Primo piano',
  'Secondo piano',
  'Terzo piano',
  'Quarto piano',
]

const a = (id: string, piano: number, nome: string, sotto?: string, foto?: string): Ambiente => ({
  id,
  piano,
  nome,
  sotto,
  foto,
})

export const AMBIENTI: Ambiente[] = [
  a('ingresso', 0, 'Ingresso', 'Atrio, civico 6', 'Ingresso_principale'),
  a('cortile', 0, 'Cortile', undefined, 'ZC_Cortile_(1)'),
  a('rotonda', 0, 'Rotonda', 'Sala centrale', 'Rotonda_Kuula'),
  a('a01', 0, 'Aula A01', 'Modellistica', 'A01_(3)'),
  a('a02', 0, 'Aula A02', 'Anatomia', 'A02_(8)'),
  a('p02', 0, 'Aula P02', undefined, 'P02_(1)'),
  a('c01', 0, 'Aula C01', 'Scultura', 'C02_ (5)'),
  a('s01', 0, 'Aula S01', 'Serigrafia', 'S01_(7)'),
  a('atrio-g', 0, 'Atrio di Incisione', undefined, 'Ala G_(2)'),
  a('g01', 0, 'Aula G01', 'Incisione', 'G01_(2)'),
  a('g02', 0, 'Aula G02', 'Incisione', 'G02_(3)'),
  a('p01', 0, 'Aula P01'),
  a('s02', 0, 'Aula S02'),
  a('s03', 0, 'Aula S03'),
  a('s04', 0, 'Aula S04'),
  a('g03', 0, 'Aula G03'),
  a('g04', 0, 'Aula G04'),
  a('g05', 0, 'Aula G05'),

  a('salone-rotonda', 1, 'Salone della Rotonda', undefined, 'R2_Salone_(4)'),
  a('centrale-rotonda', 1, 'Rotonda', 'Sala centrale', 'R2_Centrale_(1)'),
  a('a11', 1, 'Aula A11', 'Fotografia', 'Aula Foto_(2)'),
  a('a12', 1, 'Aula A12'),
  a('a13', 1, 'Aula A13'),
  a('biblioteca', 1, 'Biblioteca'),
  a('segreteria', 1, 'Segreteria didattica'),
  a('consulta', 1, 'Consulta studentesca'),

  a('salone', 2, 'Salone d’onore', undefined, 'Salone_(5)'),
  a('scalone', 2, 'Scalone', undefined, 'ZC_Scalone_(4)'),
  a('azzurra', 2, 'Sala azzurra', undefined, 'ZC_Sala Azzurra_(3)'),
  a('c28', 2, 'Aula C28', undefined, 'C28_(3)'),
  a('c29', 2, 'Aula C29', undefined, 'C29_(1)'),
  a('pinacoteca', 2, 'Pinacoteca Albertina'),
  a('direzione', 2, 'Direzione'),
  a('presidenza', 2, 'Presidenza'),

  a('a31', 3, 'Aula A31', undefined, 'A31_(4)'),
  a('a33', 3, 'Aula A33', undefined, 'A33_(2)'),
  a('p31', 3, 'Aule P31 e P32', 'Pittura', 'P31-32_(5)'),
  a('c31', 3, 'Aula C31', undefined, 'C31_(3)'),
  a('c33', 3, 'Aula C33', undefined, 'C33_(3)'),
  a('a32', 3, 'Aula A32'),
  a('p33', 3, 'Aula P33'),
  a('c34', 3, 'Aula C34'),
  a('s31', 3, 'Aula S31'),
  a('s32', 3, 'Aula S32'),
  a('s33', 3, 'Aula S33'),
  a('s34', 3, 'Aula S34'),

  a('terrazza', 4, 'Terrazza', 'Vista sul cortile', 'Panorama da terrazza'),
  a('a41', 4, 'Aula A41'),
  a('p41', 4, 'Aula P41'),
  a('c41', 4, 'Aula C41'),
  a('c42', 4, 'Aula C42'),
  a('c43', 4, 'Aula C43'),
  a('s41', 4, 'Aula S41'),
  a('s42', 4, 'Aula S42'),
]

/** Con le foto a 360 gradi si entra nel tour; gli altri ambienti hanno solo il nome. */
export const CON_FOTO = AMBIENTI.filter((x) => x.foto)
export const hrefAmbiente = (tour: string, foto: string) =>
  `${tour}#media-name=${encodeURIComponent(foto)}`
