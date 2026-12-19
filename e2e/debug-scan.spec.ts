import { expect, test } from '@playwright/test'

test('renders a code, scans it, and makes no external requests', async ({ page }) => {
  const external: string[] = []
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost')) external.push(r.url())
  })
  await page.goto('/')
  await expect(page.getByTestId('preview').locator('svg')).toBeVisible()
  await expect(page.getByTestId('scan')).toHaveText('ok', { timeout: 15_000 })

  await page.getByLabel('text').fill('Hola Gómez 🌎 ñandú')
  await expect(page.getByTestId('scan')).toHaveText('ok', { timeout: 15_000 })

  await page.getByLabel('color').fill('#cccccc')
  await expect(page.getByTestId('scan')).toHaveText('warn', { timeout: 15_000 })

  expect(external).toEqual([])
})
