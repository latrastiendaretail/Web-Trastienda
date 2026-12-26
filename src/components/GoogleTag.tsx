'use client'

import { useEffect } from 'react'
import { getConsent, CONSENT_EVENT } from '@/lib/consent'
import { GA4_ID, GOOGLE_ADS_ID, syncAdVisit } from '@/lib/tracking'

/**
 * Etiqueta de Google (GA4 + Google Ads) con Consent Mode v2 en modo básico:
 * hasta que el visitante acepta analítica o publicidad no se descarga nada de Google.
 */
export default function GoogleTag() {
  useEffect(() => {
    const configured = new Set<string>()

    function signals() {
      const c = getConsent()
      const ads = c?.ads ? 'granted' : 'denied'
      return {
        ad_storage: ads,
        ad_user_data: ads,
        ad_personalization: ads,
        analytics_storage: c?.analytics ? 'granted' : 'denied',
      }
    }

    function sync() {
      syncAdVisit()
      const c = getConsent()
      const ids = [c?.analytics ? GA4_ID : null, c?.ads ? GOOGLE_ADS_ID : null].filter(
        (id): id is string => id !== null,
      )

      if (window.gtag) {
        window.gtag('consent', 'update', signals())
      } else {
        if (ids.length === 0) return
        window.dataLayer = window.dataLayer ?? []
        // gtag.js exige recibir el objeto `arguments`, no un array
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer!.push(arguments)
        }
        window.gtag('consent', 'default', signals())
        window.gtag('js', new Date())
        const script = document.createElement('script')
        script.async = true
        script.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`
        document.head.appendChild(script)
      }

      for (const id of ids) {
        if (configured.has(id)) continue
        configured.add(id)
        window.gtag('config', id)
      }
    }

    sync()
    window.addEventListener(CONSENT_EVENT, sync)
    return () => window.removeEventListener(CONSENT_EVENT, sync)
  }, [])

  return null
}
