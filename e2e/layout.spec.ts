import { expect, test } from '@playwright/test'

test('desktop: controls on the left, preview on the right', async ({ page }) => {
  await page.goto('/')
  const controls = await page.locator('.controls-col').boundingBox()
  const preview = await page.locator('.preview-col').boundingBox()
  expect(controls && preview).toBeTruthy()
  expect(preview!.x).toBeGreaterThan(controls!.x + controls!.width - 1)
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  test('preview on top, no horizontal scroll', async ({ page }) => {
    await page.goto('/')
    const controls = await page.locator('.controls-col').boundingBox()
    const preview = await page.locator('.preview-col').boundingBox()
    expect(preview!.y).toBeLessThan(controls!.y)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflow).toBe(false)
  })
})
