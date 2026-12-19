import { expect, test, type Page } from '@playwright/test'
import { encode, type ContentType, type FieldsByType } from '../src/lib/encode/index'
import { decodeFile } from './decode'

type Case<K extends ContentType> = {
  type: K
  tab: string
  fields: FieldsByType[K]
  fill: (page: Page) => Promise<void>
}

const tb = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })

const cases: Case<ContentType>[] = [
  {
    type: 'url',
    tab: 'URL',
    fields: { url: 'example.com/path?q=1' },
    fill: (p) => tb(p, 'Website URL').fill('example.com/path?q=1'),
  },
  {
    type: 'text',
    tab: 'Text',
    fields: { text: 'Hola Gómez 🌎\nsegunda línea' },
    fill: (p) => tb(p, 'Text').fill('Hola Gómez 🌎\nsegunda línea'),
  },
  {
    type: 'wifi',
    tab: 'Wi-Fi',
    fields: { ssid: 'Casa;5G', password: 'p@ss:w,rd', security: 'WPA2', hidden: false },
    fill: async (p) => {
      await tb(p, 'Network name (SSID)').fill('Casa;5G')
      await p.getByLabel('Security').selectOption('WPA2')
      await p.getByLabel('Password', { exact: true }).fill('p@ss:w,rd')
    },
  },
  {
    type: 'contact',
    tab: 'Contact',
    fields: {
      firstName: 'Ana',
      lastName: 'Gómez',
      phone: '+57 300 123 4567',
      email: 'ana@example.com',
      company: 'ACME, Inc.',
      jobTitle: '',
      website: '',
      address: '',
    },
    fill: async (p) => {
      await tb(p, 'First name').fill('Ana')
      await tb(p, 'Last name').fill('Gómez')
      await tb(p, 'Phone').fill('+57 300 123 4567')
      await tb(p, 'Email').fill('ana@example.com')
      await tb(p, 'Company').fill('ACME, Inc.')
    },
  },
  {
    type: 'email',
    tab: 'Email',
    fields: { to: 'a@b.co', subject: 'Hola', body: 'Línea 1\nLínea 2' },
    fill: async (p) => {
      await tb(p, 'To').fill('a@b.co')
      await tb(p, 'Subject').fill('Hola')
      await tb(p, 'Message').fill('Línea 1\nLínea 2')
    },
  },
  {
    type: 'phone',
    tab: 'Phone',
    fields: { number: '+57 (300) 123-4567' },
    fill: (p) => tb(p, 'Phone number').fill('+57 (300) 123-4567'),
  },
  {
    type: 'sms',
    tab: 'SMS',
    fields: { number: '+573001234567', message: '¿Llegaste?' },
    fill: async (p) => {
      await tb(p, 'Phone number').fill('+573001234567')
      await tb(p, 'Message').fill('¿Llegaste?')
    },
  },
]

for (const c of cases) {
  test(`round trip: ${c.tab}`, async ({ page }, info) => {
    await page.goto('/')
    await page.getByRole('tab', { name: c.tab, exact: true }).click()
    await c.fill(page)
    await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', 'ok', {
      timeout: 15_000,
    })

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PNG' }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(new RegExp(`^qr-${c.type}-\\d{8}-\\d{4}\\.png$`))
    const path = info.outputPath('qr.png')
    await download.saveAs(path)
    expect(await decodeFile(path)).toBe(encode(c.type, c.fields as never))
  })
}

test('styled code with logo, gradient and rounded dots still round-trips', async ({
  page,
}, info) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('https://example.com/styled')
  await page.getByRole('button', { name: 'Classy rounded' }).click()
  await page.getByRole('button', { name: 'Colors', exact: true }).click()
  await page.getByLabel('Gradient', { exact: true }).check()
  await page.getByRole('button', { name: 'Logo', exact: true }).click()
  await page.getByRole('button', { name: 'Icon: Instagram' }).click()
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', 'ok', {
    timeout: 15_000,
  })
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download PNG' }).click(),
  ])
  const path = info.outputPath('styled.png')
  await download.saveAs(path)
  expect(await decodeFile(path)).toBe('https://example.com/styled')
})

test('SVG download is an SVG at the chosen export size', async ({ page }, info) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('example.com')
  await page.getByLabel('Export size', { exact: true }).selectOption('512')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'SVG' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/\.svg$/)
  const path = info.outputPath('qr.svg')
  await download.saveAs(path)
  const svg = (await import('node:fs')).readFileSync(path, 'utf8')
  expect(svg).toContain('<svg')
  expect(svg).toMatch(/width="512"/)
})

test('copy puts a PNG on the clipboard', async ({ page }) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('example.com')
  await page.getByRole('button', { name: 'Copy' }).click()
  await expect(page.getByText('Copied to clipboard')).toBeVisible()
})

test('risky designs warn but downloads stay enabled', async ({ page }) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('example.com')
  await page.getByRole('button', { name: 'Colors', exact: true }).click()
  await tb(page, 'Dots').fill('#999999')
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', /warn|fail/, {
    timeout: 15_000,
  })
  await expect(page.getByText(/Low contrast/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled()
})

test('oversized logo at error correction L is flagged', async ({ page }) => {
  await page.goto('/')
  await tb(page, 'Website URL').fill('example.com')
  await page.getByRole('button', { name: 'Logo', exact: true }).click()
  await page.getByRole('button', { name: 'Icon: Link' }).click()
  await page.getByLabel('Logo size').fill('0.5')
  await page.getByRole('button', { name: 'Size & quality', exact: true }).click()
  await page.getByRole('radio', { name: 'L', exact: true }).check({ force: true })
  await expect(page.getByTestId('scan-level')).toHaveAttribute('data-level', /warn|fail/, {
    timeout: 15_000,
  })
  await expect(page.getByText(/Logo is larger than is safe/)).toBeVisible()
})
