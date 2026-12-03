import { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { createOrder, getOrders } from '../services/shopService';
import { useAuthStore } from '../store/useAuthStore';
import OrderHistory from '../components/OrderHistory';

export default function Orders({ cart, updateCartQuantity, removeFromCart, clearCart }) {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    if (!user) return;
    try {
      setLoadingOrders(true);
      setError('');
      const list = await getOrders();
      setOrders(list);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar las órdenes');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const total = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

  const handleCheckout = async () => {
    if (!user) {
      setError('Debes iniciar sesión para confirmar tu orden.');
      return;
    }
    if (cart.length === 0) return;

    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      const payloadItems = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));
      await createOrder(payloadItems);
      clearCart();
      setMessage('¡Orden creada con éxito!');
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar la orden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4 pb-5">
      <h2 className="serif-title mb-1" style={{ fontSize: '2rem' }}>Bolsa de Compras y Órdenes</h2>
      <p className="text-secondary small mb-4">Revisa tus artículos seleccionados y tu historial</p>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="surface-card p-4 mb-4">
        <h5 className="serif-title fs-4 mb-3">Bolsa actual ({cart.length})</h5>
        {cart.length === 0 ? (
          <div className="text-secondary">
            <p className="mb-2">Tu bolsa está vacía.</p>
            <Link to="/" className="btn btn-sm btn-dark rounded-0">Explorar catálogo</Link>
          </div>
        ) : (
          <>
            <Table responsive hover className="align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Talla</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => {
                  const maxStock = Number(item.stock);
                  const reachedMax = Number.isFinite(maxStock) && maxStock > 0 && item.quantity >= maxStock;
                  return (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>{item.size || 'Única'}</td>
                      <td>${Number(item.price).toLocaleString()}</td>
                      <td>
                        <div className="d-inline-flex align-items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline-dark"
                            className="rounded-0 px-2 py-0"
                            aria-label={`Disminuir cantidad de ${item.name}`}
                            onClick={() => updateCartQuantity(item._id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="fw-semibold">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline-dark"
                            className="rounded-0 px-2 py-0"
                            aria-label={`Aumentar cantidad de ${item.name}`}
                            disabled={reachedMax}
                            onClick={() => updateCartQuantity(item._id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </td>
                      <td>${(Number(item.price) * Number(item.quantity)).toLocaleString()}</td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          className="rounded-0"
                          onClick={() => removeFromCart(item._id)}
                        >
                          Quitar
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-2">
              <div className="fs-5 fw-semibold">Total: ${total.toLocaleString()}</div>
              <Button
                className="btn-editorial"
                disabled={submitting}
                onClick={handleCheckout}
              >
                {submitting ? 'Procesando...' : 'Confirmar orden'}
              </Button>
            </div>
          </>
        )}
      </Card>

      {!user ? (
        <Card className="surface-card p-4">
          <p className="mb-0 text-secondary">
            Inicia sesión para ver tu historial de órdenes. <Link to="/login">Ir a login</Link>
          </p>
        </Card>
      ) : loadingOrders && orders.length === 0 ? (
        <div className="text-center py-4">
          <Spinner animation="border" variant="dark" />
        </div>
      ) : (
        <OrderHistory
          orders={orders}
          refresh={loadOrders}
          loading={loadingOrders}
          error={error}
        />
      )}
    </Container>
  );
}