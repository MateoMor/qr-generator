import { expect, test } from '@playwright/test'

test('style controls work from the keyboard', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Website URL').fill('example.com')
  const dots = page.getByRole('button', { name: 'Dots', exact: true }).nth(1)
  await dots.focus()
  await page.keyboard.press('Space')
  await expect(dots).toHaveAttribute('aria-pressed', 'true')
  const rounded = page.getByRole('button', { name: 'Rounded', exact: true })
  await rounded.focus()
  await page.keyboard.press('Enter')
  await expect(rounded).toHaveAttribute('aria-pressed', 'true')

  const colors = page.getByRole('button', { name: 'Colors', exact: true })
  await colors.focus()
  await page.keyboard.press('Enter')
  await expect(colors).toHaveAttribute('aria-expanded', 'true')
})

test('every form control has an accessible name', async ({ page }) => {
  await page.goto('/')
  for (const s of ['Corners', 'Colors', 'Logo', 'Size & quality', 'Saved styles']) {
    await page.getByRole('button', { name: s, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Icon: Link' }).click()
  const unnamed = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'input:not([type=hidden]):not([hidden]), select, textarea, button',
      ),
    ]
      .filter((el) => {
        const e = el as HTMLElement
        if (e.closest('[hidden]') || (e as HTMLInputElement).type === 'file') return false
        const labelled =
          e.getAttribute('aria-label') ||
          (e.id && document.querySelector(`label[for="${e.id}"]`)) ||
          e.closest('label')
        return !labelled && !e.textContent?.trim()
      })
      .map((e) => e.outerHTML.slice(0, 80)),
  )
  expect(unnamed).toEqual([])
})

test('typing a long text stays responsive', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Text' }).click()
  const box = page.getByRole('textbox', { name: 'Text', exact: true })
  await box.fill('x'.repeat(900))
  const start = Date.now()
  await box.pressSequentially('y'.repeat(100), { delay: 0 })
  const perKey = (Date.now() - start) / 100
  expect(perKey).toBeLessThan(30)
  await expect(page.getByTestId('scan-level')).toBeVisible({ timeout: 15_000 })
})
