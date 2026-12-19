import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PromoUltimoServicio from '../components/sections/PromoUltimoServicio'
import { promoVigente, hoyChile } from '../data/promos'

afterEach(() => {
  vi.useRealTimers()
})

function renderEn(iso) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(iso))
  return render(
    <MemoryRouter>
      <PromoUltimoServicio />
    </MemoryRouter>
  )
}

describe('promoVigente (hora de Chile)', () => {
  it('está vigente días antes del servicio', () => {
    expect(promoVigente(new Date('2026-12-19T15:00:00-03:00'))).toBe(true)
  })

  it('sigue vigente el 22/12 hasta el final del día en Chile', () => {
    expect(promoVigente(new Date('2026-12-22T23:59:00-03:00'))).toBe(true)
    // 01:00 UTC del 23 ya es 22:00 del 22 en Chile: la fecha UTC no manda.
    expect(promoVigente(new Date('2026-12-23T01:00:00Z'))).toBe(true)
  })

  it('se retira el mismo 23/12 (ya no se puede reservar) y después', () => {
    expect(promoVigente(new Date('2026-12-23T00:00:00-03:00'))).toBe(false)
    expect(promoVigente(new Date('2026-12-24T12:00:00-03:00'))).toBe(false)
    expect(promoVigente(new Date('2027-01-05T12:00:00-03:00'))).toBe(false)
  })

  it('hoyChile entrega YYYY-MM-DD', () => {
    expect(hoyChile(new Date('2026-12-19T15:00:00-03:00'))).toBe('2026-12-19')
  })
})

describe('<PromoUltimoServicio />', () => {
  it('muestra el aviso con el descuento y enlaza al flujo de Meal Prep', () => {
    renderEn('2026-12-19T12:00:00-03:00')

    expect(screen.getByTestId('promo-ultimo-servicio')).toBeInTheDocument()
    expect(screen.getByText('Último servicio del año')).toBeInTheDocument()
    expect(screen.getByText(/10% de descuento en tu Meal Prep/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Agendar el 23 de diciembre/ })).toHaveAttribute(
      'href',
      '/meal-prep'
    )
  })

  it('no muestra nada una vez pasada la fecha', () => {
    renderEn('2026-12-23T09:00:00-03:00')
    expect(screen.queryByTestId('promo-ultimo-servicio')).not.toBeInTheDocument()
  })
})
