import { hasAdsConsent, hasAnalyticsConsent } from '@/lib/consent'

export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID?.trim() || null
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || null
const ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL?.trim() || null

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export type LeadForm = 'consultoria' | 'diagnostico' | 'formacion' | 'contacto' | 'lista_espera'

/** Avisa a Google de un formulario enviado. Sin consentimiento no hace nada. */
export function trackLead(form: LeadForm): void {
  if (typeof window === 'undefined' || !window.gtag) return
  if (GA4_ID && hasAnalyticsConsent()) {
    window.gtag('event', 'generate_lead', { send_to: GA4_ID, form })
  }
  if (GOOGLE_ADS_ID && ADS_LEAD_LABEL && hasAdsConsent()) {
    window.gtag('event', 'conversion', { send_to: `${GOOGLE_ADS_ID}/${ADS_LEAD_LABEL}` })
  }
}

const CLICK_KEYS = ['gclid', 'gbraid', 'wbraid'] as const
const CLICK_ID = /^[\w.-]{1,200}$/
const VISIT_KEY = 'lt_ad_visit'
const VISIT_DAYS = 90

type AdVisit = { type: string; id: string; campaign: string; at: number }

/** Página de entrada. Vive en memoria: sin permiso de publicidad ni se guarda ni se envía. */
let landing: AdVisit | null = null

function readLanding(): AdVisit {
  const params = new URLSearchParams(window.location.search)
  const type = CLICK_KEYS.find((k) => CLICK_ID.test(params.get(k) ?? ''))
  return { type: type ?? '', id: type ? params.get(type)! : '', campaign: urlCampaign(), at: Date.now() }
}

/**
 * Recuerda 90 días el anuncio por el que llegó la visita, solo con permiso de publicidad.
 * Se llama al cargar y en cada cambio de consentimiento; si se retira, lo borra.
 */
export function syncAdVisit(): void {
  landing ??= readLanding()
  if (!hasAdsConsent()) localStorage.removeItem(VISIT_KEY)
  else if (landing.id) localStorage.setItem(VISIT_KEY, JSON.stringify(landing))
}

function getAdVisit(): AdVisit | null {
  if (!hasAdsConsent()) return null
  try {
    const visit = JSON.parse(localStorage.getItem(VISIT_KEY) ?? 'null') as AdVisit | null
    if (visit && Date.now() - visit.at < VISIT_DAYS * 86_400_000) return visit
  } catch {
    // Valor ilegible: se descarta igual que uno caducado
  }
  localStorage.removeItem(VISIT_KEY)
  return null
}

/** utm_* de la URL actual. */
function urlCampaign(): string {
  const params = new URLSearchParams(window.location.search)
  return ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term']
    .map((k) => params.get(k))
    .filter(Boolean)
    .join(' / ')
    .slice(0, 200)
}

/** Añade a un formulario de contacto de qué anuncio viene. `page` identifica la landing. */
export function addAdSource(fd: FormData, page = ''): void {
  const visit = getAdVisit()
  fd.set('campaign', [page, urlCampaign() || visit?.campaign].filter(Boolean).join(' / '))
  if (visit) {
    fd.set('ad_click_type', visit.type)
    fd.set('ad_click_id', visit.id)
  }
}
