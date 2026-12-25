import Link from 'next/link'

/** Información básica de protección de datos (art. 13 RGPD) junto a un formulario. */
export default function PrivacyNote({ purpose, className = '' }: { purpose: string; className?: string }) {
  return (
    <p className={`font-sans text-[13px] leading-relaxed ${className}`}>
      La Trastienda usará tus datos {purpose}. Puedes acceder a ellos, corregirlos o pedir que los
      borremos. Más información en la{' '}
      <Link href="/privacidad" target="_blank" className="underline underline-offset-2">
        política de privacidad
      </Link>
      .
    </p>
  )
}
