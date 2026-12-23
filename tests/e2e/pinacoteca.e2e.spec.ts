import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { importaPinacoteca } from '@/seed/pinacoteca/importa'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const SITO = 'http://pinacoteca.localhost:3000'

test.describe('Pinacoteca', () => {
  // Opere e mostre vengono dal pannello: si parte dai contenuti iniziali
  test.beforeAll(async () => {
    await importaPinacoteca(await getPayload({ config: await config }))
  })

  test('home sul suo dominio, senza violazioni WCAG 2.1 AA', async ({ page }) => {
    await page.goto(SITO)
    await expect(page).toHaveTitle(/Pinacoteca/)
    await expect(page.locator('h1')).toHaveCount(1)
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })

  test('da telefono il menu si apre, porta alla sezione e si chiude', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(SITO)
    const pulsante = page.getByRole('button', { name: 'Menu' })
    await pulsante.focus()
    await page.keyboard.press('Enter')
    await expect(pulsante).toHaveAttribute('aria-expanded', 'true')
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
    await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'Collezione' }).click()
    await expect(pulsante).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('heading', { name: 'I capolavori' })).toBeInViewport()
  })

  test('scheda di un autore: accessibile, con il quadro che si ingrandisce', async ({ page }) => {
    await page.goto(`${SITO}/collezione/filippo-lippi`)
    await expect(page.getByRole('heading', { level: 1, name: 'Filippo Lippi' })).toBeVisible()
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
    const quadro = page.locator('[data-anteprima="immagine"]').first()
    await expect
      .poll(() => quadro.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0)
    await quadro.click()
    await expect(page.getByRole('dialog')).toContainText('1 di 2')
  })

  // Dal browser: Node non sa risolvere *.localhost
  test('la testata sparisce scendendo e torna risalendo di poco', async ({ page }) => {
    await page.goto(SITO)
    const testata = page.locator('header').first()
    await page.mouse.move(400, 400)
    await page.mouse.wheel(0, 700)
    await expect(testata).not.toBeInViewport()
    await page.mouse.wheel(0, -60)
    await expect(testata).toBeInViewport()
  })

  test('i due siti restano separati', async ({ page }) => {
    for (const percorso of ['/avvisi', '/admin', '/api/users/me'])
      expect((await page.goto(`${SITO}${percorso}`))?.status()).toBe(404)
    const robots = await page.goto(`${SITO}/robots.txt`)
    expect(await robots?.text()).toContain('https://pinacoteca.localhost/sitemap.xml')
  })
})
