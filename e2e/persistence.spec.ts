import { expect, test, type Page } from '@playwright/test'

const tb = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
const open = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

test('style and type are restored after reload, content is not', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Wi-Fi' }).click()
  await tb(page, 'Network name (SSID)').fill('SecretNet')
  await page.getByLabel('Password', { exact: true }).fill('hunter2')
  await page.getByRole('button', { name: 'Rounded', exact: true }).click()
  await open(page, 'Colors')
  await tb(page, 'Dots').fill('#123456')
  await page.waitForTimeout(500) // persistence is debounced

  await page.reload()
  await expect(page.getByRole('tab', { name: 'Wi-Fi' })).toHaveAttribute('aria-selected', 'true')
  await expect(tb(page, 'Network name (SSID)')).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Rounded', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await open(page, 'Colors')
  await expect(tb(page, 'Dots')).toHaveValue('#123456')

  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }))
  expect(stored).not.toContain('SecretNet')
  expect(stored).not.toContain('hunter2')
})

test('save, reset and apply a named style', async ({ page }) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('example.com')
  await page.getByRole('button', { name: 'Classy', exact: true }).click()
  await open(page, 'Colors')
  await tb(page, 'Dots').fill('#aa0055')

  await open(page, 'Saved styles')
  await page.getByLabel('Style name').fill('Brand')
  await page.getByLabel('Style name').press('Enter')
  await expect(page.getByRole('list', { name: 'Saved styles' })).toContainText('Brand')

  await page.getByRole('button', { name: 'Reset style' }).click()
  await expect(tb(page, 'Dots')).toHaveValue('#000000')
  await page.getByRole('button', { name: 'Apply Brand' }).click()
  await expect(tb(page, 'Dots')).toHaveValue('#aa0055')
  await expect(page.getByRole('button', { name: 'Classy', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  // rename and delete (inline confirmation, no browser dialog)
  await page.getByRole('button', { name: 'Rename Brand' }).click()
  await page.getByLabel('New name').fill('Brand 2')
  await page.getByLabel('New name').press('Enter')
  await expect(page.getByRole('list', { name: 'Saved styles' })).toContainText('Brand 2')
  await page.getByRole('button', { name: 'Delete Brand 2' }).click()
  await page.getByRole('button', { name: 'Yes, delete' }).click()
  await expect(page.getByText('No saved styles yet.')).toBeVisible()
})

test('a saved style survives reload', async ({ page }) => {
  await page.goto('/')
  await open(page, 'Saved styles')
  await page.getByLabel('Style name').fill('Keep')
  await page.getByRole('button', { name: 'Save current style' }).click()
  await page.reload()
  await open(page, 'Saved styles')
  await expect(page.getByRole('list', { name: 'Saved styles' })).toContainText('Keep')
})
