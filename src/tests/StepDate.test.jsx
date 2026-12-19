import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

// Mock del cliente público (evita llamadas reales a la API).
vi.mock('../lib/publicApi', () => ({
  getCupos: vi.fn(),
  getPlatos: vi.fn(),
  getProductosHornear: vi.fn(),
  createPedido: vi.fn(),
  getPedidoResumen: vi.fn(),
  ApiError: class ApiError extends Error {},
}))

import { getCupos } from '../lib/publicApi'
import StepDate from '../components/flow/StepDate'

const CUPO_A = { id: 1, fecha: '2026-07-01T04:00:00.000Z', disponibles: 5, capacidad_maxima: 5 }
const CUPO_B = { id: 2, fecha: '2026-07-03T04:00:00.000Z', disponibles: 2, capacidad_maxima: 5 }
const CUPO_LLENO = { id: 3, fecha: '2026-07-05T04:00:00.000Z', disponibles: 0, capacidad_maxima: 5 }

function renderStep(props = {}) {
  const update = vi.fn()
  render(
    <StepDate data={{ fecha_entrega: '' }} update={update} onNext={vi.fn()} onBack={vi.fn()} {...props} />
  )
  return { update }
}

beforeEach(() => {
  getCupos.mockReset()
})

describe('StepDate', () => {
  it('llama a getCupos (GET /api/cupos) al montar', async () => {
    getCupos.mockResolvedValue([CUPO_A, CUPO_B])
    renderStep()
    await waitFor(() => expect(getCupos).toHaveBeenCalledTimes(1))
  })

  it('renderiza una tarjeta por cada fecha con cupo disponible', async () => {
    getCupos.mockResolvedValue([CUPO_A, CUPO_B])
    renderStep()
    expect(await screen.findByText('5 cupos')).toBeInTheDocument()
    expect(screen.getByText('2 cupos')).toBeInTheDocument()
    // No hay tarjetas "Sin cupo".
    expect(screen.queryByText('Sin cupo')).not.toBeInTheDocument()
  })

  it('una fecha sin cupo se muestra deshabilitada y no es seleccionable', async () => {
    getCupos.mockResolvedValue([CUPO_A, CUPO_LLENO])
    const { update } = renderStep()

    const sinCupo = await screen.findByText('Sin cupo')
    const boton = sinCupo.closest('button')

    expect(boton).toBeDisabled()
    expect(boton.className).toMatch(/cursor-not-allowed/)

    fireEvent.click(boton)
    // No se guarda ninguna fecha al hacer clic en una deshabilitada.
    expect(update).not.toHaveBeenCalled()
  })

  it('al seleccionar una fecha disponible guarda fecha_entrega', async () => {
    getCupos.mockResolvedValue([CUPO_A, CUPO_B])
    const { update } = renderStep()

    const disponible = await screen.findByText('5 cupos')
    fireEvent.click(disponible.closest('button'))

    expect(update).toHaveBeenCalledWith({ fecha_entrega: '2026-07-01', descuentoPct: 0 })
  })

  it('una fecha con descuento se marca y al elegirla guarda su %', async () => {
    getCupos.mockResolvedValue([CUPO_A, { ...CUPO_B, descuento: 10 }])
    const { update } = renderStep()

    expect(await screen.findByText('-10%')).toBeInTheDocument()
    expect(screen.getByText(/Hay fechas con descuento/)).toBeInTheDocument()
    // Sólo la fecha con descuento lleva la marca.
    expect(screen.getAllByText('10% de descuento')).toHaveLength(1)

    fireEvent.click(screen.getByText('2 cupos').closest('button'))
    expect(update).toHaveBeenCalledWith({ fecha_entrega: '2026-07-03', descuentoPct: 10 })
  })

  describe('etiqueta "Último servicio del año"', () => {
    const CUPO_23 = { id: 9, fecha: '2026-12-23T03:00:00.000Z', disponibles: 6, capacidad_maxima: 6, descuento: 10 }

    it('se muestra en la tarjeta del 23/12 de Meal Prep, con su descuento', async () => {
      getCupos.mockResolvedValue([CUPO_A, CUPO_23])
      const { update } = renderStep({ data: { servicio: 'meal_prep', fecha_entrega: '' } })

      // Una sola etiqueta: la fecha normal no la lleva.
      expect(await screen.findAllByText('Último servicio del año')).toHaveLength(1)
      expect(screen.getByText('-10%')).toBeInTheDocument()

      fireEvent.click(screen.getByText('6 cupos').closest('button'))
      expect(update).toHaveBeenCalledWith({ fecha_entrega: '2026-12-23', descuentoPct: 10 })
    })

    it('no se muestra en Cocinera a Domicilio aunque exista esa fecha', async () => {
      getCupos.mockResolvedValue([CUPO_23])
      renderStep({ data: { servicio: 'cocinera', fecha_entrega: '' } })

      await screen.findByText('6 cupos')
      expect(screen.queryByText('Último servicio del año')).not.toBeInTheDocument()
    })

    it('no se muestra si el 23/12 ya no tiene cupo', async () => {
      getCupos.mockResolvedValue([{ ...CUPO_23, disponibles: 0 }])
      renderStep({ data: { servicio: 'meal_prep', fecha_entrega: '' } })

      await screen.findByText('Sin cupo')
      expect(screen.queryByText('Último servicio del año')).not.toBeInTheDocument()
    })
  })

  it('una fecha llena no anuncia su descuento', async () => {
    getCupos.mockResolvedValue([CUPO_A, { ...CUPO_LLENO, descuento: 10 }])
    renderStep()

    await screen.findByText('Sin cupo')
    expect(screen.queryByText('-10%')).not.toBeInTheDocument()
    expect(screen.queryByText(/Hay fechas con descuento/)).not.toBeInTheDocument()
  })
})
