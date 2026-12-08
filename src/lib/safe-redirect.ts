/**
 * Convierte un `redirect_url` recibido por la URL en una ruta interna.
 * Cualquier destino de otro origen (incluido `javascript:` o `//otro.sitio`)
 * se sustituye por el destino por defecto.
 */
export function safeRedirectPath(raw: string | null, origin: string, fallback = '/campus'): string {
  if (!raw) return fallback
  try {
    const url = new URL(raw, origin)
    if (url.origin !== origin) return fallback
    const path = `${url.pathname}${url.search}${url.hash}`
    return path.startsWith('//') ? fallback : path
  } catch {
    return fallback
  }
}
