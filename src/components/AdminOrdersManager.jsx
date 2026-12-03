import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Form, Modal, Spinner, Table } from 'react-bootstrap';
import { getAllOrders, updateOrderStatus } from '../services/shopService';

const STATUS_OPTIONS = ['pendiente', 'pagada', 'cancelada'];

const STATUS_BADGE = {
  pendiente: 'warning',
  pagada: 'success',
  cancelada: 'danger',
};

const money = (value) =>
  value == null || !Number.isFinite(Number(value))
    ? 'No disponible'
    : Number(value).toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
      });

const dateLabel = (order) => {
  const d = new Date(order.createdAt || order.date || '');
  return Number.isNaN(d.getTime()) ? 'Sin fecha' : d.toLocaleString('es-CO');
};

const customerLabel = (order) => {
  if (!order.user) return 'Usuario no disponible';
  if (typeof order.user === 'string') return order.user;
  return order.user.name || order.user.email || 'Cliente';
};

const itemsOf = (order) => (Array.isArray(order.items) ? order.items : []);

const itemName = (item) =>
  item.product?.name ||
  item.name ||
  item.productName ||
  (typeof item.product === 'string' ? item.product : 'Producto');

export default function AdminOrdersManager() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const list = await getAllOrders();
      setOrders(list);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar las órdenes de la tienda');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      setUpdatingId(orderId);
      setMessage('');
      setError('');
      const updated = await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, ...(updated || {}), status: nextStatus } : o))
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      setMessage(`Estado de la orden #${String(orderId).slice(-6)} actualizado a "${nextStatus}"`);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el estado de la orden');
    } finally {
      setUpdatingId(null);
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'todas' || order.status === statusFilter;
    const hay = [
      order._id,
      customerLabel(order),
      order.user?.email || '',
      ...itemsOf(order).map(itemName),
    ]
      .join(' ')
      .toLowerCase();
    const matchesSearch = !normalizedSearch || hay.includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });

  return (
    <Card className="surface-card p-4 mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 className="serif-title fs-4 mb-0">Gestión de Pedidos y Estados</h5>
          <small className="text-secondary">
            Administra todas las órdenes de clientes y actualiza su estado (pendiente, pagada, cancelada)
          </small>
        </div>
        <Button
          variant="outline-dark"
          size="sm"
          className="rounded-0"
          onClick={loadOrders}
          disabled={loading}
        >
          {loading ? 'Actualizando...' : 'Actualizar pedidos'}
        </Button>
      </div>

      {message && (
        <Alert variant="success" dismissible onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <Form.Label className="small mb-1">Buscar por ID, cliente o producto</Form.Label>
          <Form.Control
            size="sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ej. 6b1132, Favian, Camiseta..."
          />
        </div>
        <div className="col-md-4">
          <Form.Label className="small mb-1">Filtrar por estado</Form.Label>
          <Form.Select
            size="sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="todas">Todos los estados</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st} className="text-capitalize">
                {st}
              </option>
            ))}
          </Form.Select>
        </div>
        <div className="col-md-2 d-flex align-items-end">
          <Button
            size="sm"
            variant="outline-secondary"
            className="rounded-0 w-100"
            onClick={() => {
              setSearch('');
              setStatusFilter('todas');
            }}
          >
            Limpiar
          </Button>
        </div>
      </div>

      {loading && !orders.length ? (
        <div className="text-center py-4">
          <Spinner animation="border" variant="dark" />
        </div>
      ) : !filteredOrders.length ? (
        <p className="text-secondary mb-0">No hay pedidos que coincidan con el filtro actual.</p>
      ) : (
        <Table hover responsive className="mb-0 align-middle">
          <thead>
            <tr>
              <th>ID Orden</th>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Cambiar estado</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => {
              const currentStatus = order.status || 'pendiente';
              return (
                <tr key={order._id}>
                  <td className="text-break small">{order._id}</td>
                  <td>
                    <div className="fw-medium">{customerLabel(order)}</div>
                    {order.user?.email && (
                      <div className="text-secondary small">{order.user.email}</div>
                    )}
                  </td>
                  <td className="small">{dateLabel(order)}</td>
                  <td className="fw-semibold">{money(order.total)}</td>
                  <td>
                    <Badge bg={STATUS_BADGE[currentStatus] || 'secondary'} className="text-capitalize">
                      {currentStatus}
                    </Badge>
                  </td>
                  <td style={{ minWidth: '150px' }}>
                    <Form.Select
                      size="sm"
                      value={currentStatus}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      aria-label={`Estado de orden ${order._id}`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </Form.Select>
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline-dark"
                      className="rounded-0"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Ver compra
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      <Modal show={!!selectedOrder} onHide={() => setSelectedOrder(null)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Detalle de orden</Modal.Title>
        </Modal.Header>
        {selectedOrder && (
          <>
            <Modal.Body>
              <p className="text-break mb-1">
                <strong>ID:</strong> {selectedOrder._id}
              </p>
              <p className="mb-1">
                <strong>Cliente:</strong> {customerLabel(selectedOrder)}
                {selectedOrder.user?.email ? ` (${selectedOrder.user.email})` : ''}
              </p>
              <p className="mb-3">
                <strong>Fecha:</strong> {dateLabel(selectedOrder)} ·{' '}
                <strong className="text-capitalize">{selectedOrder.status || 'pendiente'}</strong>
              </p>
              {itemsOf(selectedOrder).length ? (
                <Table responsive size="sm">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Precio unitario</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsOf(selectedOrder).map((item, idx) => (
                      <tr key={idx}>
                        <td>{itemName(item)}</td>
                        <td>{item.quantity ?? 'No disponible'}</td>
                        <td>{money(item.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-secondary">No hay artículos registrados en esta orden.</p>
              )}
              <div className="fs-6 mt-2">
                <strong>Total: {money(selectedOrder.total)}</strong>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
                Cerrar
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </Card>
  );
}