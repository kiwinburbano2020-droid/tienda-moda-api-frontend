import { useEffect, useState } from 'react';
import { Container, Card, Form, Button, Table, Alert, Row, Col, Spinner } from 'react-bootstrap';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/shopService';
import InventorySummary from '../components/InventorySummary';
import UserManagement from '../components/UserManagement';
import AdminOrdersManager from '../components/AdminOrdersManager';

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'ropa',
  size: 'M',
  stock: '',
  image: '',
  imageFile: null,
};

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [summaryFailed, setSummaryFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProducts = async () => {
    try {
      setLoading(true);
      setSummaryFailed(false);
      const list = await getProducts();
      setProducts(list);
    } catch (err) {
      setSummaryFailed(true);
      setError(err.response?.data?.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setPreviewUrl('');
    const fileInput = document.getElementById('product-image-file');
    if (fileInput) fileInput.value = '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'image' && !form.imageFile) {
      setPreviewUrl(value.trim());
    }
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen del producto no debe superar los 5 MB.');
      return;
    }
    setError('');
    setForm((prev) => ({ ...prev, imageFile: file }));
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleEditSelect = (product) => {
    setMessage('');
    setError('');
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      category: product.category || 'ropa',
      size: product.size || 'M',
      stock: product.stock ?? '',
      image: product.image || '',
      imageFile: null,
    });
    setPreviewUrl(product.image || '');
    const fileInput = document.getElementById('product-image-file');
    if (fileInput) fileInput.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setIsSubmitting(true);
    try {
      const baseData = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        size: form.size,
        stock: Number(form.stock),
        image: form.image.trim(),
        imageFile: form.imageFile,
      };

      if (editingId) {
        await updateProduct(editingId, baseData);
        setMessage('Producto e imagen actualizados correctamente en Cloudinary');
      } else {
        await createProduct(baseData);
        setMessage('Producto creado correctamente');
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar producto');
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
      if (editingId === id) resetForm();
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

      <InventorySummary
        products={products}
        loading={loading}
        failed={summaryFailed}
        onRefresh={loadProducts}
      />

      <AdminOrdersManager />

      <UserManagement />

      <Card className="surface-card p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="serif-title fs-4 mb-0">
            {editingId ? 'Editar Producto' : 'Nuevo Producto'}
          </h5>
          {editingId && (
            <Button variant="outline-secondary" size="sm" className="rounded-0" onClick={resetForm}>
              Cancelar edición
            </Button>
          )}
        </div>
        <Form onSubmit={handleSubmit}>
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
              <Form.Control id="product-image" name="image" value={form.image} onChange={handleChange} placeholder="https://res.cloudinary.com/..." />
            </Col>
            <Col md={4}>
              <Form.Label htmlFor="product-image-file">Subir imagen a Cloudinary (PC)</Form.Label>
              <Form.Control id="product-image-file" type="file" accept="image/*" onChange={handleImageFile} />
            </Col>
            <Col md={4}>
              <Form.Label htmlFor="product-description">Descripción</Form.Label>
              <Form.Control id="product-description" name="description" value={form.description} onChange={handleChange} placeholder="Material, color y detalles" />
            </Col>
          </Row>
          {previewUrl && (
            <div className="mt-3">
              <img src={previewUrl} alt="Vista previa" style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid #e4e4e7' }} />
            </div>
          )}
          <Button id="product-submit" type="submit" className="btn-editorial mt-3" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : editingId ? 'Actualizar Producto' : 'Guardar Producto'}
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
                <th>Imagen</th>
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
                  <td>
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: '44px', height: '44px', objectFit: 'cover', border: '1px solid #e4e4e7' }}
                      />
                    ) : (
                      <span className="text-secondary small">Sin foto</span>
                    )}
                  </td>
                  <td>{p.name}</td>
                  <td className="text-capitalize">{p.category}</td>
                  <td>{p.size}</td>
                  <td>${Number(p.price).toLocaleString()}</td>
                  <td>{p.stock}</td>
                  <td className="d-flex gap-2">
                    <Button
                      variant="outline-dark"
                      size="sm"
                      className="rounded-0"
                      onClick={() => handleEditSelect(p)}
                    >
                      Editar
                    </Button>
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