import { useEffect, useState } from 'react';
import { Container, Card, Form, Button, Table, Alert, Row, Col, Spinner } from 'react-bootstrap';
import { getProducts, createProduct, deleteProduct } from '../services/shopService';

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'ropa',
  size: 'M',
  stock: '',
  image: '',
};

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProducts = async () => {
    try {
      setLoading(true);
      const list = await getProducts();
      setProducts(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('La imagen del producto no debe superar los 2 MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setIsSubmitting(true);
    try {
      const imgValue = form.image.trim();
      const isHttpUrl = /^https?:\/\//i.test(imgValue);
      const created = await createProduct({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        size: form.size,
        stock: Number(form.stock),
        ...(isHttpUrl ? { image: imgValue } : {}),
      });
      if (created?._id && imgValue) {
        const savedImages = JSON.parse(localStorage.getItem('product_images') || '{}');
        savedImages[created._id] = imgValue;
        localStorage.setItem('product_images', JSON.stringify(savedImages));
      }
      setForm(initialForm);
      setMessage('Producto creado correctamente');
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear producto');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setMessage('');
    setError('');
    setDeletingId(id);
    try {
      await deleteProduct(id);
      setMessage('Producto eliminado');
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar producto');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Container className="py-4 pb-5">
      <h2 className="serif-title mb-1" style={{ fontSize: '2rem' }}>Panel de Administración</h2>
      <p className="text-secondary small mb-4">Gestión de inventario y catálogo de Tienda Moda</p>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="surface-card p-4 mb-4">
        <h5 className="serif-title fs-4 mb-3">Nuevo Producto</h5>
        <Form onSubmit={handleCreate}>
          <Row className="g-3">
            <Col md={4}>
              <Form.Label htmlFor="product-name">Nombre</Form.Label>
              <Form.Control id="product-name" name="name" value={form.name} onChange={handleChange} required placeholder="Ej. Abrigo Lana Clásico" />
            </Col>
            <Col md={2}>
              <Form.Label htmlFor="product-price">Precio</Form.Label>
              <Form.Control id="product-price" type="number" name="price" value={form.price} onChange={handleChange} required min="0" placeholder="240000" />
            </Col>
            <Col md={2}>
              <Form.Label htmlFor="product-category">Categoría</Form.Label>
              <Form.Select id="product-category" name="category" value={form.category} onChange={handleChange}>
                <option value="ropa">ropa</option>
                <option value="calzado">calzado</option>
                <option value="accesorios">accesorios</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Label htmlFor="product-size">Talla</Form.Label>
              <Form.Control id="product-size" name="size" value={form.size} onChange={handleChange} placeholder="M / 40 / Única" />
            </Col>
            <Col md={2}>
              <Form.Label htmlFor="product-stock">Stock</Form.Label>
              <Form.Control id="product-stock" type="number" name="stock" value={form.stock} onChange={handleChange} required min="0" placeholder="15" />
            </Col>
            <Col md={4}>
              <Form.Label htmlFor="product-image">URL de Imagen (opcional)</Form.Label>
              <Form.Control id="product-image" name="image" value={form.image} onChange={handleChange} placeholder="https://images.unsplash.com/..." />
            </Col>
            <Col md={4}>
              <Form.Label htmlFor="product-image-file">O subir imagen desde PC</Form.Label>
              <Form.Control id="product-image-file" type="file" accept="image/*" onChange={handleImageFile} />
            </Col>
            <Col md={4}>
              <Form.Label htmlFor="product-description">Descripción</Form.Label>
              <Form.Control id="product-description" name="description" value={form.description} onChange={handleChange} placeholder="Material, color y detalles" />
            </Col>
          </Row>
          {form.image && (
            <div className="mt-3">
              <img src={form.image} alt="Vista previa" style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid #e4e4e7' }} />
            </div>
          )}
          <Button id="product-submit" type="submit" className="btn-editorial mt-3" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
          </Button>
        </Form>
      </Card>

      <Card className="surface-card p-4">
        <h5 className="serif-title fs-4 mb-3">Productos Registrados</h5>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="dark" />
          </div>
        ) : (
          <Table hover responsive className="mb-0 align-middle">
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
                  <td className="text-capitalize">{p.category}</td>
                  <td>{p.size}</td>
                  <td>${Number(p.price).toLocaleString()}</td>
                  <td>{p.stock}</td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="rounded-0"
                      disabled={deletingId === p._id}
                      onClick={() => handleDelete(p._id)}
                    >
                      {deletingId === p._id ? 'Eliminando...' : 'Eliminar'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </Container>
  );
}
