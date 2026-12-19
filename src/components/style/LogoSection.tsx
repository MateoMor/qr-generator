import { useRef, useState } from 'react'
import { ICONS, iconSvg } from '../../icons'
import { SAFE_LOGO_SIZE } from '../../lib/checks'
import { LOGO_DEFAULTS } from '../../lib/style'
import { useApp } from '../../state/store'
import { Slider, Toggle } from '../ui'
import { Section } from './Section'

const MAX_RASTER = 512

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(file)
  })
}

/** SVGs are kept as-is; raster images are downscaled to at most 512px. */
export async function loadLogoFile(file: File): Promise<string> {
  const url = await readAsDataUrl(file)
  if (file.type === 'image/svg+xml') return url
  const img = new Image()
  img.src = url
  await img.decode()
  const scale = Math.min(1, MAX_RASTER / Math.max(img.naturalWidth, img.naturalHeight))
  if (scale === 1 && file.type === 'image/png') return url
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * scale)
  canvas.height = Math.round(img.naturalHeight * scale)
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

export function LogoSection() {
  const { state, updateStyle, ec } = useApp()
  const logo = state.style.logo
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const tint = state.style.dots.gradient?.from ?? state.style.dots.color
  const safe = SAFE_LOGO_SIZE[ec]

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    if (!/^image\/(png|jpeg|svg\+xml|webp|gif)$/.test(file.type)) {
      setError('Please choose a PNG, JPG or SVG image.')
      return
    }
    try {
      const src = await loadLogoFile(file)
      updateStyle((s) => ({
        ...s,
        logo: { ...LOGO_DEFAULTS, ...(s.logo ?? {}), src, kind: 'upload', iconId: undefined },
      }))
    } catch {
      setError('That image could not be read.')
    }
  }

  return (
    <Section title="Logo">
      <div className="form-grid">
        <div className="button-row">
          <button type="button" className="btn small" onClick={() => fileRef.current?.click()}>
            Upload image…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            hidden
            data-testid="logo-file"
            onChange={(e) => {
              void onFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {logo && (
            <button
              type="button"
              className="btn small ghost danger"
              onClick={() => updateStyle((s) => ({ ...s, logo: null }))}
            >
              Remove logo
            </button>
          )}
        </div>
        {error && <p className="hint error-text">{error}</p>}

        <div>
          <h3 className="sub">Or pick an icon</h3>
          <div className="icon-grid" role="group" aria-label="Icons">
            {ICONS.map((icon) => {
              const selected = logo?.kind === 'icon' && logo.iconId === icon.id
              return (
                <button
                  key={icon.id}
                  type="button"
                  className={`icon-btn${selected ? ' on' : ''}`}
                  aria-pressed={selected}
                  aria-label={`Icon: ${icon.label}`}
                  title={icon.label}
                  onClick={() =>
                    updateStyle((s) => ({
                      ...s,
                      // src is re-rendered at draw time (see withResolvedLogo); keep a copy for saved styles.
                      logo: {
                        ...LOGO_DEFAULTS,
                        ...(s.logo ?? {}),
                        kind: 'icon',
                        iconId: icon.id,
                        src: '',
                      },
                    }))
                  }
                  dangerouslySetInnerHTML={{ __html: iconSvg(icon, tint) }}
                />
              )
            })}
          </div>
        </div>

        {logo && (
          <>
            {logo.kind === 'upload' && (
              <div className="logo-current">
                <img src={logo.src} alt="Current logo" />
              </div>
            )}
            <Slider
              label="Logo size"
              value={logo.size}
              min={0.1}
              max={0.5}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(size) =>
                updateStyle((s) => (s.logo ? { ...s, logo: { ...s.logo, size } } : s))
              }
              hint={
                <span className={logo.size > safe + 1e-9 ? 'error-text' : ''}>
                  Safe up to {Math.round(safe * 100)}% at error correction {ec}.
                </span>
              }
            />
            <Slider
              label="Space around logo"
              value={logo.margin}
              min={0}
              max={20}
              step={1}
              format={(v) => `${v}px`}
              onChange={(margin) =>
                updateStyle((s) => (s.logo ? { ...s, logo: { ...s.logo, margin } } : s))
              }
            />
            <Toggle
              label="Hide dots behind logo"
              checked={logo.hideBackgroundDots}
              onChange={(hideBackgroundDots) =>
                updateStyle((s) => (s.logo ? { ...s, logo: { ...s.logo, hideBackgroundDots } } : s))
              }
            />
          </>
        )}
      </div>
    </Section>
  )
}
