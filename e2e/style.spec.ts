import { expect, test, type Page } from '@playwright/test'

async function withUrl(page: Page) {
  await page.goto('/')
  await page.getByLabel('Website URL').fill('example.com')
  await expect(page.getByTestId('preview').locator('svg')).toBeVisible()
}

const openSection = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click()

test('picking a dot shape changes the preview', async ({ page }) => {
  await withUrl(page)
  const before = await page.getByTestId('preview').innerHTML()
  await page.getByRole('button', { name: 'Dots', exact: true }).nth(1).click() // the swatch (section header is first)
  await expect(page.getByRole('button', { name: 'Dots', exact: true }).nth(1)).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect.poll(() => page.getByTestId('preview').innerHTML()).not.toBe(before)
})

test('adding an icon logo makes Auto error correction resolve to H', async ({ page }) => {
  await withUrl(page)
  await openSection(page, 'Size & quality')
  await expect(page.getByText('Auto (M)')).toBeVisible()
  await openSection(page, 'Logo')
  await page.getByRole('button', { name: 'Icon: WhatsApp' }).click()
  await expect(page.getByText('Auto (H)')).toBeVisible()
  await expect(page.getByTestId('preview').locator('image')).toHaveCount(1)
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', 'ok', {
    timeout: 15_000,
  })
})

test('swap colors swaps dots and background', async ({ page }) => {
  await withUrl(page)
  await openSection(page, 'Colors')
  await page.getByRole('textbox', { name: 'Dots', exact: true }).fill('#112233')
  await page.getByRole('button', { name: 'Swap colors' }).click()
  await expect(page.getByRole('textbox', { name: 'Dots', exact: true })).toHaveValue('#ffffff')
  await expect(page.getByRole('textbox', { name: 'Background', exact: true })).toHaveValue(
    '#112233',
  )
  // Inverted codes are decoded with tryInvert off (spec §5.6), so they fail outright.
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', 'fail', {
    timeout: 15_000,
  })
  await expect(page.getByText('Dots are lighter than the background')).toBeVisible()
})

test('preview stays visible while scrolling the controls', async ({ page }) => {
  await withUrl(page)
  for (const s of ['Corners', 'Colors', 'Logo', 'Size & quality']) await openSection(page, s)
  await page.getByRole('button', { name: 'Icon: Link' }).click()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.getByTestId('preview')).toBeInViewport()
})
