/** @type {import('next').NextConfig} */

// Google Ads + GA4, según https://developers.google.com/tag-platform/security/guides/csp
// (más googleads.g.doubleclick.net en script-src: la guía no lo lista, pero la etiqueta lo carga).
// (CSP no admite comodín en el TLD: se listan .com y .es), LinkedIn Insight y PostHog.
const MEDICION_SCRIPT =
  'https://www.googletagmanager.com https://www.googleadservices.com https://www.google.com https://googleads.g.doubleclick.net https://snap.licdn.com https://us-assets.i.posthog.com https://eu-assets.i.posthog.com'
const MEDICION_CONNECT =
  'https://www.googletagmanager.com https://*.google-analytics.com https://www.googleadservices.com https://*.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://*.google.com https://*.google.es https://px.ads.linkedin.com https://us.i.posthog.com https://us-assets.i.posthog.com https://eu.i.posthog.com https://eu-assets.i.posthog.com'

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // 'unsafe-eval' solo hace falta en desarrollo (React reconstruye stack
      // traces con eval). Next.js/React no lo usan en producción.
      // clerk.accounts.dev = instancia Development (local); clerk.latrastiendaretail.es
      // = Frontend API custom domain de la instancia Production. Se mantienen ambos
      // para que dev y prod funcionen con el mismo next.config.mjs.
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV !== 'production' ? " 'unsafe-eval'" : ''} https://clerk.accounts.dev https://*.clerk.accounts.dev https://clerk.latrastiendaretail.es https://challenges.cloudflare.com https://www.youtube.com https://www.youtube-nocookie.com https://js.stripe.com https://app.cal.com ${MEDICION_SCRIPT}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.clerk.accounts.dev https://clerk.latrastiendaretail.es",
      "font-src 'self' https://fonts.gstatic.com https://*.clerk.accounts.dev https://clerk.latrastiendaretail.es",
      "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://clerk.accounts.dev https://*.clerk.accounts.dev https://clerk.latrastiendaretail.es https://accounts.latrastiendaretail.es https://challenges.cloudflare.com https://js.stripe.com https://*.stripe.com https://hooks.stripe.com https://app.cal.com https://www.googletagmanager.com",
      "img-src 'self' data: https: blob:",
      `connect-src 'self' https://*.clerk.accounts.dev https://clerk.accounts.dev https://clerk.latrastiendaretail.es https://api.clerk.com https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://merchant-ui-api.stripe.com https://*.stripe.com https://app.cal.com ${MEDICION_CONNECT}`,
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "upgrade-insecure-requests",
    ].join('; '),
  },
]

const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.latrastiendaretail.es' }],
        destination: 'https://latrastiendaretail.es/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
