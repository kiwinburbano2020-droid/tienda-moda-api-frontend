import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminDashboard from '../pages/AdminDashboard';
import * as shopService from '../services/shopService';

jest.mock('../services/shopService');

describe('AdminDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    shopService.getProducts.mockResolvedValue([
      {
        _id: '1',
        name: 'Abrigo Lana Clásico',
        category: 'ropa',
        size: 'M',
        price: 240000,
        stock: 15,
      },
    ]);
    shopService.createProduct.mockResolvedValue({
      _id: '2',
      name: 'Botines Cuero Urban',
      category: 'calzado',
      size: '40',
      price: 285000,
      stock: 12,
    });
  });

  test('renderiza los productos cargados desde el servicio', async () => {
    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Abrigo Lana Clásico')).toBeInTheDocument();
    });
  });

  test('crea un nuevo producto al enviar el formulario', async () => {
    shopService.getProducts
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          _id: '2',
          name: 'Botines Cuero Urban',
          category: 'calzado',
          size: '40',
          price: 285000,
          stock: 12,
        },
      ]);

    render(<AdminDashboard />);

    await userEvent.type(screen.getByLabelText(/^nombre$/i), 'Botines Cuero Urban');
    await userEvent.type(screen.getByLabelText(/^precio$/i), '285000');
    await userEvent.selectOptions(screen.getByLabelText(/^categoría$/i), 'calzado');
    await userEvent.clear(screen.getByLabelText(/^talla$/i));
    await userEvent.type(screen.getByLabelText(/^talla$/i), '40');
    await userEvent.type(screen.getByLabelText(/^stock$/i), '12');
    await userEvent.click(screen.getByRole('button', { name: /guardar producto/i }));

    await waitFor(() => {
      expect(shopService.createProduct).toHaveBeenCalled();
      expect(screen.getByText(/producto creado correctamente/i)).toBeInTheDocument();
      expect(screen.getByText('Botines Cuero Urban')).toBeInTheDocument();
    });
  });
});
