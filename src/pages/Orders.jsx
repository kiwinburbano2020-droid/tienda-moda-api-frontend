import { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Alert } from 'react-bootstrap';
import { createOrder, getOrders } from '../services/shopService';
import { useAuthStore } from '../store/useAuthStore';
import { Link } from 'react-router-dom';

export default function Orders({ cart, removeFromCart, clearCart }) {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const list = await getOrders();
      setOrders(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar órdenes');
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const totalCart = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      const payload = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));
      await createOrder(payload);
      clearCart();
      setMessage('¡Orden creada con éxito y stock actualizado!');
      await fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo completar la orden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4 pb-5">
      <h2 className="serif-title mb-4" style={{ fontSize: '2rem' }}>Bolsa y Mis Órdenes</h2>
      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="surface-card p-4 mb-4">
        <h5 className="serif-title fs-4 mb-3">Bolsa actual</h5>
        {cart.length === 0 ? (
          <p className="text-secondary mb-0">Tu bolsa está vacía.</p>
        ) : (
          <>
            <Table hover responsive className="mt-2 align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Subtotal</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>${Number(item.price).toLocaleString()}</td>
                    <td>${Number(item.price * item.quantity).toLocaleString()}</td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="rounded-0"
                        onClick={() => removeFromCart(item._id)}
                      >
                        Quitar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Total: ${Number(totalCart).toLocaleString()}</h5>
              {token ? (
                <Button id="checkout-submit" className="btn-editorial" onClick={handleCheckout} disabled={submitting}>
                  {submitting ? 'Procesando...' : 'Confirmar Orden'}
                </Button>
              ) : (
                <Button as={Link} to="/login" className="btn-editorial">
                  Inicia sesión para ordenar
                </Button>
              )}
            </div>
          </>
        )}
      </Card>

      {token && (
        <Card className="surface-card p-4">
          <h5 className="serif-title fs-4 mb-3">Historial de Órdenes</h5>
          {orders.length === 0 ? (
            <p className="text-secondary mb-0">Aún no has realizado órdenes.</p>
          ) : (
            <Table hover responsive className="mt-2 align-middle mb-0">
              <thead>
                <tr>
                  <th>ID Orden</th>
                  <th>Estado</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>{order._id}</td>
                    <td className="text-capitalize">{order.status || 'pendiente'}</td>
                    <td>${Number(order.total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}
    </Container>
  );
}
