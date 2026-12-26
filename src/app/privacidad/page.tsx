import type { Metadata } from 'next'
import LegalLayout from '@/components/legal/LegalLayout'

export const metadata: Metadata = {
  title: 'Política de Privacidad — La Trastienda',
  description: 'Información sobre el tratamiento de datos personales en La Trastienda conforme al RGPD y la LOPD-GDD.',
  robots: { index: false },
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-14">
    <h2 className="font-display font-medium text-tinta text-2xl tracking-[-0.01em] mb-5 pb-4 border-b border-lino/50">
      {title}
    </h2>
    <div className="space-y-4">{children}</div>
  </section>
)

const P = ({ children }: { children: React.ReactNode }) => (
  <p className="font-sans text-[15px] text-tinta/80 leading-relaxed">{children}</p>
)

const SubSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-6">
    <h3 className="font-sans text-[11px] text-cuero uppercase tracking-[0.1em] mb-3">{title}</h3>
    <div className="space-y-3 pl-4 border-l-2 border-lino/50">{children}</div>
  </div>
)

const Li = ({ children }: { children: React.ReactNode }) => (
  <li className="font-sans text-[15px] text-tinta/80 leading-relaxed flex gap-2">
    <span className="text-acento mt-1 shrink-0">—</span>
    <span>{children}</span>
  </li>
)

export default function PrivacidadPage() {
  return (
    <LegalLayout title="Política de Privacidad" lastUpdated="Diciembre 2026">

      <div className="mb-12 p-6 border border-acento/30 bg-acento/5">
        <p className="font-sans text-[14px] text-tinta/70 leading-relaxed">
          En La Trastienda respetamos tu privacidad. Esta política explica qué datos personales
          recogemos, con qué finalidad y cómo puedes ejercer tus derechos conforme al{' '}
          <strong>Reglamento (UE) 2016/679 (RGPD)</strong> y la{' '}
          <strong>Ley Orgánica 3/2018 (LOPD-GDD)</strong>.
        </p>
      </div>

      <Section title="1. Responsable del tratamiento">
        <P>
          El responsable del tratamiento de sus datos personales es:
        </P>
        <div className="border border-lino/60 divide-y divide-lino/40">
          {[
            ['Denominación social', 'Asociación Española para el Desarrollo del Talento y la Empleabilidad en Retail (AEDTER)'],
            ['CIF', 'G88929443'],
            ['Domicilio', 'C/ Francesc Layret, 10-16, 1º P3, 08208 Sabadell (Barcelona)'],
            ['Correo electrónico', 'latrastienda.retail@gmail.com'],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-2 px-5 py-3 gap-4">
              <span className="font-sans text-[11px] text-cuero uppercase tracking-[0.1em]">{label}</span>
              <span className="font-sans text-[14px] text-tinta/80">{value}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="2. Datos personales que tratamos">
        <P>
          Según la forma en que interactúes con nuestra plataforma, tratamos las siguientes
          categorías de datos:
        </P>

        <SubSection title="Formulario de contacto">
          <ul className="space-y-2">
            <Li>Nombre, correo electrónico y, si lo indicas, teléfono</Li>
            <Li>Número de tiendas, en las solicitudes de diagnóstico de empresas</Li>
            <Li>Campaña desde la que llegas, si vienes de un anuncio</Li>
            <Li>
              Identificador del clic en nuestro anuncio de Google, solo si aceptas las cookies de
              publicidad. Nos sirve para saber qué anuncios traen clientes, y podemos comunicárselo a
              Google sin tu nombre ni tus datos de contacto
            </Li>
            <Li>Tipo de audiencia (Particular, Empresa o Institución)</Li>
            <Li>Contenido del mensaje</Li>
          </ul>
        </SubSection>

        <SubSection title="Campus digital (registro y acceso)">
          <ul className="space-y-2">
            <Li>Nombre, dirección de correo electrónico e imagen de perfil (gestionados por Clerk)</Li>
            <Li>Progreso formativo: lecciones completadas y tiempo de visionado</Li>
            <Li>Datos de inscripción a cursos</Li>
          </ul>
        </SubSection>

        <SubSection title="Compra de cursos">
          <ul className="space-y-2">
            <Li>Nombre, correo electrónico y dirección de facturación</Li>
            <Li>Datos de la transacción (importe, fecha, método de pago) gestionados por Stripe</Li>
            <Li>
              En caso de pago aplazado, los datos que solicite Klarna para evaluar y conceder
              la financiación, tratados por Klarna como responsable independiente
            </Li>
          </ul>
        </SubSection>

        <SubSection title="Newsletter">
          <ul className="space-y-2">
            <Li>Correo electrónico</Li>
            <Li>
              Prueba del consentimiento: texto aceptado, fecha y origen (checkout), conforme al
              art. 7 RGPD
            </Li>
          </ul>
        </SubSection>

        <SubSection title="Navegación en el sitio web">
          <ul className="space-y-2">
            <Li>
              Datos técnicos estrictamente necesarios para el funcionamiento del sitio (sesión de
              autenticación)
            </Li>
            <Li>
              Estadísticas de uso de la web y datos sobre nuestros anuncios, solo si los aceptas en el
              aviso de cookies
            </Li>
          </ul>
        </SubSection>
      </Section>

      <Section title="3. Finalidades y bases jurídicas del tratamiento">
        <div className="overflow-x-auto">
          <table className="w-full border border-lino/60 text-[13px]">
            <thead>
              <tr className="bg-tinta/5 border-b border-lino/60">
                <th className="text-left px-4 py-3 font-sans font-medium text-[10px] text-cuero uppercase tracking-[0.08em]">Finalidad</th>
                <th className="text-left px-4 py-3 font-sans font-medium text-[10px] text-cuero uppercase tracking-[0.08em]">Base jurídica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lino/40">
              {[
                ['Atender tu solicitud de contacto', 'Interés legítimo del responsable (art. 6.1.f RGPD)'],
                ['Avisarte de la apertura de un curso si te apuntas a la lista de espera', 'Consentimiento (art. 6.1.a RGPD). Puedes retirarlo en cualquier momento'],
                ['Medir el uso de la web y la eficacia de nuestros anuncios', 'Consentimiento, a través del aviso de cookies (art. 6.1.a RGPD)'],
                ['Gestionar tu acceso al Campus digital', 'Ejecución de una relación contractual/formativa (art. 6.1.b RGPD)'],
                ['Registrar el progreso formativo', 'Ejecución de la relación formativa (art. 6.1.b RGPD)'],
                ['Gestionar la compra de cursos, el cobro y la facturación', 'Ejecución de contrato (art. 6.1.b) y obligación legal fiscal y contable (art. 6.1.c RGPD)'],
                ['Enviar la newsletter con comunicaciones comerciales', 'Consentimiento expreso, confirmado por doble opt-in (art. 6.1.a RGPD y art. 21 LSSI)'],
                ['Informar a los alumnos de servicios propios similares a los contratados (p. ej. sesión 1:1)', 'Interés legítimo (art. 6.1.f RGPD y art. 21.2 LSSI). Puedes oponerte en cualquier momento'],
                ['Comunicaciones sobre el servicio', 'Interés legítimo / consentimiento (art. 6.1.a y 6.1.f RGPD)'],
              ].map(([fin, base]) => (
                <tr key={fin} className="hover:bg-tinta/[0.02] transition-colors">
                  <td className="px-4 py-3 font-sans text-tinta/80 leading-snug">{fin}</td>
                  <td className="px-4 py-3 font-sans text-tinta/60 leading-snug">{base}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="4. Transferencias internacionales de datos">
        <P>
          Para la prestación de nuestros servicios utilizamos los siguientes proveedores que pueden
          tratar datos fuera del Espacio Económico Europeo:
        </P>
        <ul className="space-y-3 mt-2">
          <Li>
            <strong>Clerk Technologies, Inc.</strong> (EEUU) — gestión de identidad y autenticación.
            Las transferencias se amparan en las garantías adecuadas previstas en el RGPD (Cláusulas
            Contractuales Tipo o decisión de adecuación).
          </Li>
          <Li>
            <strong>Supabase, Inc.</strong> — base de datos y almacenamiento de progreso formativo.
            Los datos se almacenan en servidores dentro de la UE cuando así está configurado.
          </Li>
          <Li>
            <strong>Google LLC / YouTube</strong> (EEUU) — reproducción de vídeos formativos embebidos.
            La interacción con los reproductores puede implicar la transmisión de datos a Google
            conforme a su propia política de privacidad.
          </Li>
          <Li>
            <strong>Google Ireland Ltd. / Google LLC</strong> (Google Analytics y Google Ads) y{' '}
            <strong>LinkedIn Ireland Unlimited Company</strong> — medición de visitas y de anuncios,
            solo si lo aceptas en el aviso de cookies.
          </Li>
          <Li>
            <strong>PostHog, Inc.</strong> (EEUU) — estadísticas de uso de la web y del Campus, solo si
            lo aceptas en el aviso de cookies.
          </Li>
          <Li>
            <strong>Stripe Payments Europe, Ltd.</strong> — procesamiento de pagos y emisión de
            facturas. Actúa como encargado del tratamiento con garantías adecuadas conforme al RGPD.
          </Li>
          <Li>
            <strong>Resend (Plus Five Five, Inc.)</strong> (EEUU) — envío de correos transaccionales
            y de la newsletter por cuenta de La Trastienda, bajo Cláusulas Contractuales Tipo.
          </Li>
          <Li>
            <strong>Cal.com, Inc.</strong> (EEUU) — reserva de las sesiones individuales 1:1, cuando
            el usuario decide agendarlas.
          </Li>
          <Li>
            <strong>Klarna Bank AB</strong> (Suecia) — si eliges pagar a plazos, Klarna trata tus
            datos como <strong>responsable independiente</strong> para evaluar y conceder la
            financiación, conforme a su propia política de privacidad.
          </Li>
        </ul>
      </Section>

      <Section title="5. Conservación de los datos">
        <ul className="space-y-3">
          <Li>
            <strong>Formulario de contacto:</strong> los datos se conservan durante el tiempo necesario
            para atender la solicitud y, en su caso, durante los plazos de prescripción legal
            aplicables (máximo 3 años).
          </Li>
          <Li>
            <strong>Campus digital:</strong> los datos de acceso y progreso se conservan mientras
            mantengas una cuenta activa. Tras la baja, se eliminan en un plazo máximo de 6 meses,
            salvo obligación legal de conservación.
          </Li>
          <Li>
            <strong>Compras y facturación:</strong> durante los plazos de prescripción fiscal y
            contable aplicables (con carácter general, hasta 6 años).
          </Li>
          <Li>
            <strong>Newsletter:</strong> hasta que retires el consentimiento o te des de baja. La
            prueba del consentimiento y de la baja se conserva mientras pueda ser exigible.
          </Li>
        </ul>
      </Section>

      <Section title="6. Derechos de los interesados">
        <P>
          Puedes ejercer en cualquier momento los siguientes derechos reconocidos por el RGPD y
          la LOPD-GDD:
        </P>
        <div className="grid sm:grid-cols-2 gap-3 mt-2">
          {[
            ['Acceso', 'Conocer qué datos tratamos sobre ti.'],
            ['Rectificación', 'Corregir datos inexactos o incompletos.'],
            ['Supresión', 'Solicitar la eliminación de tus datos.'],
            ['Oposición', 'Oponerte al tratamiento basado en interés legítimo.'],
            ['Limitación', 'Restringir el tratamiento en determinados supuestos.'],
            ['Portabilidad', 'Recibir tus datos en formato estructurado.'],
          ].map(([right, desc]) => (
            <div key={right} className="border border-lino/60 px-4 py-4">
              <span className="block font-sans text-[10px] text-cuero uppercase tracking-[0.1em] mb-1">{right}</span>
              <span className="font-sans text-[14px] text-tinta/70">{desc}</span>
            </div>
          ))}
        </div>
        <P>
          Para ejercer cualquiera de estos derechos, dirígete a <strong>latrastienda.retail@gmail.com</strong>{' '}
          adjuntando copia de tu documento de identidad. Tienes derecho a presentar una reclamación
          ante la <strong>Agencia Española de Protección de Datos (AEPD)</strong>{' '}
          en <a href="https://www.aepd.es" className="text-acento hover:underline" target="_blank" rel="noopener noreferrer">www.aepd.es</a>.
        </P>
        <P>
          Puedes <strong>darte de baja de la newsletter</strong> en cualquier momento desde el
          enlace incluido en cada envío, sin coste y sin necesidad de justificación. También puedes
          oponerte a las comunicaciones sobre servicios propios similares por el mismo medio.
        </P>
      </Section>

      <Section title="7. Seguridad de los datos">
        <P>
          Aplicamos medidas técnicas y organizativas apropiadas para proteger tus datos personales
          frente a accesos no autorizados, pérdida o destrucción accidental. Entre ellas:
          comunicaciones cifradas mediante TLS, autenticación segura gestionada por Clerk, y
          control de acceso mediante Row Level Security (RLS) en nuestra base de datos.
        </P>
      </Section>

      <Section title="8. Cambios en esta política">
        <P>
          Podemos actualizar esta Política de Privacidad para reflejar cambios legales o en
          nuestros servicios. Publicaremos la nueva versión en esta misma página con la fecha de
          última actualización. Te recomendamos revisarla periódicamente.
        </P>
      </Section>

    </LegalLayout>
  )
}
