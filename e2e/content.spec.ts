import { expect, test } from '@playwright/test'

test('typing a URL renders the preview and scans OK', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Enter some content to see your QR code.')).toBeVisible()
  await page.getByLabel('Website URL').fill('example.com')
  await expect(page.getByTestId('preview').locator('svg')).toBeVisible()
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', 'ok', {
    timeout: 15_000,
  })
  await expect(page.getByTestId('capacity')).toContainText('simple')
})

test('switching types keeps each form’s values for the session', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Website URL').fill('keep.me')
  await page.getByRole('tab', { name: 'Wi-Fi' }).click()
  await page.getByLabel('Network name (SSID)').fill('Home')
  await page.getByRole('tab', { name: 'URL' }).click()
  await expect(page.getByLabel('Website URL')).toHaveValue('keep.me')
  await page.getByRole('tab', { name: 'Wi-Fi' }).click()
  await expect(page.getByLabel('Network name (SSID)')).toHaveValue('Home')
})

test('Wi-Fi password hides for open networks and can be revealed', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Wi-Fi' }).click()
  const pass = page.getByLabel('Password')
  await expect(pass).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Show' }).click()
  await expect(pass).toHaveAttribute('type', 'text')
  await page.getByLabel('Security').selectOption('nopass')
  await expect(page.getByLabel('Password')).toHaveCount(0)
})

test('too much content shows an error and disables download', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Text' }).click()
  await page.getByRole('textbox', { name: 'Text', exact: true }).fill('x'.repeat(3000))
  await expect(page.getByTestId('capacity')).toContainText('Too long')
  await expect(page.getByText('Too much content for a QR code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
})
