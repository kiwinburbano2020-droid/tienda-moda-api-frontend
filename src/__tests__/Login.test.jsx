import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import { useAuthStore } from '../store/useAuthStore';

describe('Login', () => {
  const originalLogin = useAuthStore.getState().login;

  beforeEach(() => {
    act(() => {
      useAuthStore.setState({ user: null, token: null, loading: false, error: null });
    });
  });

  afterEach(() => {
    act(() => {
      useAuthStore.setState({ login: originalLogin });
    });
  });

  test('inicia sesión exitosamente y navega según el rol', async () => {
    const mockLogin = jest.fn(async () => ({
      ok: true,
      user: { name: 'Admin', email: 'admin1@tiendamoda.com', role: 'admin' },
    }));
    act(() => {
      useAuthStore.setState({ login: mockLogin });
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/products" element={<div>Vista Admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'admin1@tiendamoda.com');
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'admin123456789');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('admin1@tiendamoda.com', 'admin123456789');
      expect(screen.getByText('Vista Admin')).toBeInTheDocument();
    });
  });

  test('muestra mensaje de error cuando las credenciales son inválidas', async () => {
    const mockLogin = jest.fn(async () => {
      useAuthStore.setState({ error: 'Credenciales inválidas' });
      return { ok: false, message: 'Credenciales inválidas' };
    });
    act(() => {
      useAuthStore.setState({ login: mockLogin });
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'malo@test.com');
    await userEvent.type(screen.getByLabelText(/contraseña/i), '1234');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => {
      expect(screen.getByText(/credenciales inválidas/i)).toBeInTheDocument();
    });
  });
});
