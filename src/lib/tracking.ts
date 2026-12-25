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

export type LeadForm = 'consultoria' | 'diagnostico' | 'contacto' | 'lista_espera'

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

/**
 * Campaña de la URL actual (utm_*), para saber de qué anuncio viene cada contacto.
 * No guarda nada en el dispositivo ni recoge identificadores de clic.
 */
export function getCampaign(): string {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  return ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term']
    .map((k) => params.get(k))
    .filter(Boolean)
    .join(' / ')
    .slice(0, 200)
}
