import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { SEZIONI_PANNELLO } from '@/access/pannello'

// Viste del pannello che non sono voci del menu laterale di Payload
const NON_NEL_MENU = new Set(['integrazioni', 'changelog'])

describe('Icone del menu laterale del pannello', () => {
  it('ogni sezione del menu ha la sua icona (node scripts/icone-pannello.mjs)', () => {
    const scss = readFileSync(path.resolve('src/app/(payload)/_icone-menu.scss'), 'utf8')
    const senza = SEZIONI_PANNELLO.filter(
      (s) =>
        !NON_NEL_MENU.has(s) &&
        !scss.includes(`#nav-${s}::before`) &&
        !scss.includes(`#nav-global-${s}::before`),
    )
    expect(senza).toEqual([])
  })
})
