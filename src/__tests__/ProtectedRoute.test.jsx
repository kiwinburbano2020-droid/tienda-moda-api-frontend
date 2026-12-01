import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuthStore } from '../store/useAuthStore';

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null });
  });

  test('redirige a /login cuando no hay usuario autenticado', () => {
    render(
      <MemoryRouter initialEntries={['/admin/products']}>
        <Routes>
          <Route path="/login" element={<div>Pantalla Login</div>} />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div>Panel Admin</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Pantalla Login')).toBeInTheDocument();
    expect(screen.queryByText('Panel Admin')).not.toBeInTheDocument();
  });

  test('redirige a / cuando un usuario sin rol permitido intenta acceder a /admin/products', () => {
    useAuthStore.setState({
      token: 'fake-token',
      user: { name: 'Cliente', email: 'cliente@test.com', role: 'user' },
    });

    render(
      <MemoryRouter initialEntries={['/admin/products']}>
        <Routes>
          <Route path="/" element={<div>Catálogo Cliente</div>} />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div>Panel Admin</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Catálogo Cliente')).toBeInTheDocument();
    expect(screen.queryByText('Panel Admin')).not.toBeInTheDocument();
  });

  test('permite el acceso cuando el usuario tiene rol admin', () => {
    useAuthStore.setState({
      token: 'admin-token',
      user: { name: 'Admin', email: 'admin1@tiendamoda.com', role: 'admin' },
    });

    render(
      <MemoryRouter initialEntries={['/admin/products']}>
        <Routes>
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div>Panel Admin</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Panel Admin')).toBeInTheDocument();
  });
});
