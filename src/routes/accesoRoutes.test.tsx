import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { RutaProtegida, RutaPublica, RutaSeleccionRol } from './accesoRoutes'
import { clearSession, setSession } from '../lib/storage/session'
import type { AuthResponse } from '../api/types'

const usuarioCliente: AuthResponse = {
  token: 'token-cliente',
  usuario: {
    id: 1,
    email: 'cliente@agendify.com',
    nombreCompleto: 'Cliente',
    telefono: '1234',
    urlAvatar: '',
    activo: true,
    roles: ['CLIENTE'],
    perfilProfesionalId: null,
    perfilClienteId: 10,
    requiereSeleccionRol: false,
  },
}

const usuarioPendiente: AuthResponse = {
  token: 'token-pendiente',
  usuario: {
    ...usuarioCliente.usuario,
    id: 2,
    roles: ['SIN_DEFINIR'],
    requiereSeleccionRol: true,
    perfilClienteId: null,
  },
}

afterEach(() => {
  clearSession()
  localStorage.clear()
})

describe('accesoRoutes', () => {
  it('redirige a login cuando la ruta protegida no tiene sesion', () => {
    render(
      <MemoryRouter initialEntries={['/cliente']}>
        <Routes>
          <Route element={<RutaProtegida />}>
            <Route path="/cliente" element={<div>Panel cliente</div>} />
          </Route>
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.queryByText('Login')).not.toBeNull()
  })

  it('permite la ruta protegida con sesion valida', () => {
    setSession(usuarioCliente)

    render(
      <MemoryRouter initialEntries={['/cliente']}>
        <Routes>
          <Route element={<RutaProtegida />}>
            <Route path="/cliente" element={<div>Panel cliente</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    )

    expect(screen.queryByText('Panel cliente')).not.toBeNull()
  })

  it('redirige al selector cuando el usuario aun no definio rol', () => {
    setSession(usuarioPendiente)

    render(
      <MemoryRouter initialEntries={['/cliente']}>
        <Routes>
          <Route element={<RutaProtegida />}>
            <Route path="/cliente" element={<div>Panel cliente</div>} />
          </Route>
          <Route path="/seleccionar-rol" element={<div>Seleccion de rol</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.queryByText('Seleccion de rol')).not.toBeNull()
  })

  it('la ruta publica redirige al dashboard cuando ya hay sesion', () => {
    setSession(usuarioCliente)

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<RutaPublica />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
          <Route path="/cliente" element={<div>Panel cliente</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.queryByText('Panel cliente')).not.toBeNull()
  })

  it('la ruta de seleccion de rol no deja pasar a un usuario ya resuelto', () => {
    setSession(usuarioCliente)

    render(
      <MemoryRouter initialEntries={['/seleccionar-rol']}>
        <Routes>
          <Route element={<RutaSeleccionRol />}>
            <Route path="/seleccionar-rol" element={<div>Seleccion de rol</div>} />
          </Route>
          <Route path="/cliente" element={<div>Panel cliente</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.queryByText('Panel cliente')).not.toBeNull()
})
})
