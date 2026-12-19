/**
 * Promoción de fin de año: último servicio de Meal Prep del 2026.
 *
 * Esto sólo cubre lo que se VE en el sitio (etiqueta de la fecha y banners). El
 * descuento real y la disponibilidad del día se configuran en el panel admin
 * (Meal Prep → Cupos: fecha, capacidad y "Descuento %"); el servidor es quien lo
 * aplica al precio. Si se cambia el % aquí pero no en el panel, el texto
 * prometería algo que el pedido no cobra: mantener ambos iguales.
 *
 * Para retirar la promoción basta con borrar este archivo y sus usos
 * (PromoUltimoServicio y la etiqueta de StepDate).
 */
export const PROMO_ULTIMO_SERVICIO = {
  servicio: 'meal_prep',
  fecha: '2026-12-23', // día del servicio (YYYY-MM-DD)
  descuento: 10, // %
  etiqueta: 'Último servicio del año',
  ruta: '/meal-prep', // flujo de pedido de Meal Prep
}

const ZONA = 'America/Santiago'

/** Hoy como YYYY-MM-DD en hora de Chile (no la del navegador ni la UTC). */
export function hoyChile(ahora = new Date()) {
  return ahora.toLocaleDateString('en-CA', { timeZone: ZONA })
}

/**
 * ¿Se sigue promocionando? Las fechas sólo se pueden reservar hasta el día
 * anterior (el listado público exige `fecha > hoy`), así que el aviso se retira
 * apenas llega el día del servicio y no manda a nadie a una fecha ya cerrada.
 */
export function promoVigente(ahora = new Date()) {
  return hoyChile(ahora) < PROMO_ULTIMO_SERVICIO.fecha
}
