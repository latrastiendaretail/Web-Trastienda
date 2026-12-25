/**
 * Consentimiento de cookies por categorías. Cada una se acepta por separado:
 * activar un vídeo no autoriza la analítica ni la publicidad.
 */
export type Consent = {
  analytics: boolean
  ads: boolean
  video: boolean
}

const KEY = 'lt_consent_v2'
const VIDEO_KEY = 'lt_video_consent'
// Formato anterior ('all' | 'essential'). Su texto no mencionaba la publicidad,
// así que solo se respeta para los vídeos; para lo demás se vuelve a preguntar.
const LEGACY_KEY = 'lt_consent'

export const CONSENT_EVENT = 'lt-consent-change'

export const ACCEPT_ALL: Consent = { analytics: true, ads: true, video: true }
export const REJECT_ALL: Consent = { analytics: false, ads: false, video: false }

/** Retirar el permiso borra también las cookies que se crearon mientras lo hubo. */
function removeRevokedCookies(consent: Consent) {
  const revoked = document.cookie
    .split('; ')
    .map((c) => c.split('=')[0])
    .filter((n) => (!consent.analytics && n.startsWith('_ga')) || (!consent.ads && n.startsWith('_gcl')))
  const host = window.location.hostname
  for (const name of revoked) {
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`
    }
  }
}

function notify() {
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

/** Decisión tomada en el aviso, o null si todavía no ha elegido. */
export function getConsent(): Consent | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    const c = JSON.parse(raw) as Partial<Consent>
    return { analytics: c.analytics === true, ads: c.ads === true, video: c.video === true }
  } catch {
    return null
  }
}

export function setConsent(consent: Consent): void {
  localStorage.setItem(KEY, JSON.stringify(consent))
  localStorage.removeItem(LEGACY_KEY)
  localStorage.removeItem(VIDEO_KEY)
  removeRevokedCookies(consent)
  notify()
}

export function clearConsent(): void {
  localStorage.removeItem(KEY)
  localStorage.removeItem(LEGACY_KEY)
  localStorage.removeItem(VIDEO_KEY)
  removeRevokedCookies(REJECT_ALL)
  notify()
}

export function hasAnalyticsConsent(): boolean {
  return getConsent()?.analytics === true
}

export function hasAdsConsent(): boolean {
  return getConsent()?.ads === true
}

export function hasVideoConsent(): boolean {
  if (typeof window === 'undefined') return false
  if (getConsent()?.video) return true
  return localStorage.getItem(VIDEO_KEY) === '1' || localStorage.getItem(LEGACY_KEY) === 'all'
}

/** Botón "Activar vídeo": autoriza solo YouTube. */
export function grantVideoConsent(): void {
  localStorage.setItem(VIDEO_KEY, '1')
  notify()
}
