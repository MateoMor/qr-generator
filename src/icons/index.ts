import { Contact, Link, Mail, MapPin, MessageSquare, Phone, Wifi } from 'lucide-static'
import {
  siFacebook,
  siInstagram,
  siTelegram,
  siTiktok,
  siWhatsapp,
  siX,
  siYoutube,
} from 'simple-icons'

/**
 * Built-in logo icons. Generic glyphs from Lucide (ISC), brand glyphs from Simple Icons (CC0).
 * Brand icons are trademarks of their owners, used for identification only.
 * (LinkedIn is absent: both libraries removed it at LinkedIn's request.)
 */
export type IconDef = {
  id: string
  label: string
  kind: 'generic' | 'brand'
  inner: string
  color?: string
}

/** Inner markup of a Lucide SVG string (everything between the <svg> tags). */
const lucideInner = (svg: string) =>
  svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .trim()

const generic = (id: string, label: string, svg: string): IconDef => ({
  id,
  label,
  kind: 'generic',
  inner: lucideInner(svg),
})
const brand = (id: string, label: string, icon: { path: string; hex: string }): IconDef => ({
  id,
  label,
  kind: 'brand',
  inner: `<path d="${icon.path}"/>`,
  color: `#${icon.hex}`,
})

export const ICONS: IconDef[] = [
  generic('link', 'Link', Link),
  generic('wifi', 'Wi-Fi', Wifi),
  generic('mail', 'Email', Mail),
  generic('phone', 'Phone', Phone),
  generic('sms', 'SMS', MessageSquare),
  generic('contact', 'Contact', Contact),
  generic('map-pin', 'Location', MapPin),
  brand('whatsapp', 'WhatsApp', siWhatsapp),
  brand('instagram', 'Instagram', siInstagram),
  brand('facebook', 'Facebook', siFacebook),
  brand('x', 'X', siX),
  brand('youtube', 'YouTube', siYoutube),
  brand('tiktok', 'TikTok', siTiktok),
  brand('telegram', 'Telegram', siTelegram),
]

export const iconById = (id: string | undefined) => ICONS.find((i) => i.id === id)

/** A padded, rounded-square SVG badge with a white glyph. Generic icons take `tint` (the dot color). */
export function iconSvg(icon: IconDef, tint: string): string {
  const bg = icon.kind === 'brand' ? icon.color! : tint
  const glyph =
    icon.kind === 'brand'
      ? `<g fill="#fff">${icon.inner}</g>`
      : `<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon.inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${bg}"/><g transform="translate(22 22) scale(2.333)">${glyph}</g></svg>`
}

export const iconDataUrl = (icon: IconDef, tint: string) =>
  `data:image/svg+xml;base64,${btoa(iconSvg(icon, tint))}`
