import { useEffect, useState } from 'react';
import { Container, Card, Form, Button, Table, Alert, Row, Col } from 'react-bootstrap';
import { getProducts, createProduct, deleteProduct } from '../services/shopService';

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'ropa',
  size: 'M',
  stock: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProducts = async () => {
    try {
      const list = await getProducts();
      setProducts(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar productos');
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await createProduct({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        size: form.size,
        stock: Number(form.stock),
      });
      setForm(initialForm);
      setMessage('Producto creado correctamente');
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear producto');
    }
  };

  const handleDelete = async (id) => {
    setMessage('');
    setError('');
    try {
      await deleteProduct(id);
      setMessage('Producto eliminado');
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar producto');
    }
  };

  return (
    <Container>
      <h2 className="mb-4">Administración de Productos (Admin)</h2>
      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="p-4 mb-4 shadow-sm">
        <h5>Nuevo Producto</h5>
        <Form onSubmit={handleCreate}>
          <Row className="g-3">
            <Col md={4}>
              <Form.Label>Nombre</Form.Label>
              <Form.Control name="name" value={form.name} onChange={handleChange} required />
            </Col>
            <Col md={2}>
              <Form.Label>Precio</Form.Label>
              <Form.Control type="number" name="price" value={form.price} onChange={handleChange} required min="0" />
            </Col>
            <Col md={2}>
              <Form.Label>Categoría</Form.Label>
              <Form.Select name="category" value={form.category} onChange={handleChange}>
                <option value="ropa">ropa</option>
                <option value="calzado">calzado</option>
                <option value="accesorios">accesorios</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Label>Talla</Form.Label>
              <Form.Control name="size" value={form.size} onChange={handleChange} />
            </Col>
            <Col md={2}>
              <Form.Label>Stock</Form.Label>
              <Form.Control type="number" name="stock" value={form.stock} onChange={handleChange} required min="0" />
            </Col>
            <Col md={12}>
              <Form.Label>Descripción</Form.Label>
              <Form.Control name="description" value={form.description} onChange={handleChange} />
            </Col>
          </Row>
          <Button type="submit" variant="primary" className="mt-3">
            Guardar Producto
          </Button>
        </Form>
      </Card>

      <Card className="p-3 shadow-sm">
        <h5>Productos Registrados</h5>
        <Table striped bordered hover responsive className="mt-2">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Talla</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.size}</td>
                <td>${Number(p.price).toLocaleString()}</td>
                <td>{p.stock}</td>
                <td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(p._id)}>
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </Container>
  );
}
