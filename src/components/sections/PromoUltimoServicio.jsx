import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PROMO_ULTIMO_SERVICIO as PROMO, promoVigente } from '../../data/promos'

/**
 * Aviso de la promoción "último servicio del año" (Meal Prep).
 * Se usa en el Home y en la página de Meal Prep.
 *
 * La vigencia se resuelve en el navegador, después de montar: el sitio se
 * pre-renderiza en el build y, si se decidiera ahí, el aviso quedaría fijo en el
 * HTML con la fecha de la compilación (y desajustaría la hidratación). Sin JS o
 * antes de montar no se muestra nada, que es el fallo seguro.
 */
export default function PromoUltimoServicio({ className = '' }) {
  const [vigente, setVigente] = useState(false)

  useEffect(() => {
    setVigente(promoVigente())
  }, [])

  if (!vigente) return null

  return (
    <section
      className={`bg-background-warm ${className}`}
      aria-label={`Promoción: ${PROMO.etiqueta}`}
      data-testid="promo-ultimo-servicio"
    >
      <div className="container-site py-6">
        <div className="rounded-3xl border-2 border-terracotta bg-ivory px-6 py-5 md:px-10 md:py-6 shadow-[0_12px_48px_rgba(194,121,47,0.18)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-center md:text-left">
          <div>
            <p className="inline-block rounded-full bg-[#15803D] text-ivory text-xs font-bold tracking-wide uppercase px-3 py-1 mb-2">
              {PROMO.etiqueta}
            </p>
            <h2 className="font-display text-espresso text-2xl md:text-3xl font-bold leading-tight">
              {PROMO.descuento}% de descuento en tu Meal Prep
            </h2>
            <p className="font-body text-warm-gray text-sm md:text-base mt-1">
              Agenda el <strong className="text-espresso">23 de diciembre</strong>, el último servicio del
              año, y el descuento se aplica solo al elegir esa fecha. Cupos limitados.
            </p>
          </div>
          <Link to={PROMO.ruta} className="btn-primary whitespace-nowrap self-center">
            Agendar el 23 de diciembre
          </Link>
        </div>
      </div>
    </section>
  )
}
