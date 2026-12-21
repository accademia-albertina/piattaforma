"""
Offerta formativa dall'Excel della vicedirezione → JSON per la piattaforma.

    python3 -I scripts/offerta-formativa/estrai-offerta.py Offerta.xlsx src/seed/offerta-formativa/offerta-2026-2027.json

L'Excel ha una riga per insegnamento in un piano di studio (scuola, indirizzo, ordinamento) con
codice, annualità, livello, ambito e docenti. Qui si ripulisce soltanto (spazi, refusi evidenti,
CFA e ore scritti nel titolo, docenti alternativi o in co-docenza): l'abbinamento con i corsi già
salvati lo fa la piattaforma (src/lib/offerta-formativa.ts).
"""
import json
import re
import sys

import openpyxl

# Colonna "Scuola" dell'Excel → scuola della piattaforma, indirizzo e ordinamento (coorte)
PIANI = {
    'Cinema Fotografia e Audiovisivo': ('cinema-fotografia-e-audiovisivo', None, None),
    'Cinema Fotografia e Audiovisivo - 2022/2023 -': ('cinema-fotografia-e-audiovisivo', None, '2022/2023'),
    'Comunicazione': ('comunicazione-e-valorizzazione-del-patrimonio-artistico-contemporaneo', None, None),
    'Comunicazione B': ('comunicazione-e-valorizzazione-del-patrimonio-artistico-contemporaneo', None, None),
    'Decorazione': ('decorazione', None, None),
    'Decorazione - a.a. 2021/2022 -': ('decorazione', None, '2021/2022'),
    'Decorazione - Arte Pubblica': ('decorazione', 'Arte pubblica', None),
    'Decorazione - Spazi e pratiche del contemporaneo.': ('decorazione', 'Spazi e pratiche del contemporaneo', None),
    'Didattica': ('didattica-dellarte', None, None),
    'Didattica museale': ('didattica-dellarte', 'Didattica museale', None),
    'Grafica': ('grafica-darte', None, None),
    'Grafica - a.a. 2021/2022 -': ('grafica-darte', None, '2021/2022'),
    "Grafica d'Arte ed Editoria d'Arte": ('grafica-darte', 'Grafica d’arte ed editoria d’arte', None),
    'Grafica - Illustrazione e Fumetto': ('grafica-darte', 'Illustrazione e fumetto', None),
    "Nuove tecnologia dell'arte": ('nuove-tecnologie-dellarte', None, None),
    "Nuove tecnologia dell'arte - Media art": ('nuove-tecnologie-dellarte', 'Media art', None),
    "Nuove tecnologia dell'arte - Media art - a.a. 2024/2025 -": ('nuove-tecnologie-dellarte', 'Media art', '2024/2025'),
    "Nuove tecnologia dell'arte - Multimedia Exhibit e Digital Performance": ('nuove-tecnologie-dellarte', 'Multimedia exhibit e digital performance', None),
    'Pittura': ('pittura', None, None),
    'Pittura B': ('pittura', None, None),
    "Progettazione Artistica per l'impresa": ('progettazione-artistica-per-limpresa', None, None),
    'Progettazione - Design del Prodotto': ('progettazione-artistica-per-limpresa', 'Design del prodotto', None),
    'Progettazione - Fashion design': ('progettazione-artistica-per-limpresa', 'Fashion design', None),
    'Scenografia Cine Tv': ('scenografia', 'Cinema e televisione', None),
    'Scenografia - Cine Tv B': ('scenografia', 'Cinema e televisione', None),
    'Scenografia Teatro': ('scenografia', 'Teatro', None),
    'Scenografia - Teatro B': ('scenografia', 'Teatro', None),
    'Scultura': ('scultura', None, None),
    'Scultura B': ('scultura', None, None),
}

AMBITI = {
    'base': 'base',
    'caratterizzante': 'caratterizzante',
    'caretterizzante': 'caratterizzante',
    'base e caratt.': 'base-caratterizzante',
    'affini': 'affine',
    'lingua straniera': 'lingua',
}

# Refusi evidenti nei codici
CODICI = {'ABVAPA64': 'ABVPA64'}

# Docenti indicati come gruppo, non come persone: la riga resta senza docente
NON_PERSONE = re.compile(r"docenti di storia dell'arte|da nominare|dottorand", re.I)


def spazi(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def tipografico(s):
    return s.replace("'", '’')


def codice(s):
    c = re.sub(r'\(.*?\)', '', str(s or '')).replace(' ', '').upper()
    return CODICI.get(c, c) or None


def titolo(s):
    """'Inglese (4 cfa / 24h) idoneità' → denominazione, CFA, ore, numero dell'annualità."""
    t = spazi(s)
    cfa = ore = None
    m = re.search(r'\((\d+)\s*cfa\s*/\s*(\d+)\s*h\)', t, re.I)
    if m:
        cfa, ore = int(m.group(1)), int(m.group(2))
    t = spazi(re.sub(r'\(.*?\)', '', t))
    t = re.sub(r'\s+idoneità$', '', t)
    m = re.match(r'^(.*?)\s+(\d)$', t)
    materia, numero = (m.group(1), int(m.group(2))) if m else (t, None)
    return tipografico(t), tipografico(materia), numero, cfa, ore


def docenti(cella, livello, numero):
    """Gruppi di docenti: '/' separa docenti alternativi (corsi diversi), '+' la co-docenza."""
    gruppi = []
    for alt in str(cella or '').split('/'):
        alt = spazi(alt)
        if not alt or NON_PERSONE.search(alt) and '+' not in alt:
            continue
        solo = re.search(r'\(solo\s+(.*?)\)', alt, re.I)
        if solo:
            cond = solo.group(1).strip().lower()
            if cond == 't' and livello != 'triennio':
                continue
            m = re.search(r'(\d)$', cond)
            if m and numero != int(m.group(1)):
                continue
        alt = re.sub(r'\(solo .*?\)', '', alt, flags=re.I)
        persone = []
        for p in alt.split('+'):
            p = spazi(re.sub(r'[()?]', '', p))
            p = re.sub(r'^[A-Z]\.\s*', '', p)  # "R.PACE" → "PACE"
            if p and not NON_PERSONE.search(p):
                persone.append(p.title())
        if persone:
            gruppi.append(persone)
    return gruppi


def main(sorgente, destinazione):
    ws = openpyxl.load_workbook(sorgente, data_only=True).active
    righe = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not r[1]:
            continue
        livello = 'triennio' if spazi(r[4]) == 'T' else 'biennio' if spazi(r[5]) == 'B' else None
        scuola, indirizzo, ordinamento = PIANI[spazi(r[7])]
        denominazione, materia, numero, cfa, ore = titolo(r[1])
        anno = r[3] if isinstance(r[3], int) else None
        righe.append({
            'codice': codice(r[0]),
            'denominazione': denominazione,
            'materia': materia,
            'numero': numero,
            'cfa': cfa,
            'ore': ore,
            'anno': anno,
            'livello': livello,
            'ambito': AMBITI.get(spazi(r[6]).lower()),
            'scuola': scuola,
            'indirizzo': indirizzo,
            'ordinamento': ordinamento,
            'docenti': docenti(r[8], livello, numero),
        })
    with open(destinazione, 'w', encoding='utf-8') as f:
        json.dump(righe, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'{len(righe)} righe → {destinazione}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
