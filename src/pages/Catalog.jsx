import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Form } from 'react-bootstrap';
import { getProducts } from '../services/shopService';

export default function Catalog({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const list = await getProducts();
        setProducts(list);
      } catch (err) {
        setError(err.response?.data?.message || 'No se pudieron cargar los productos');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = category === 'todas'
    ? products
    : products.filter((p) => p.category === category);

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Catálogo Tienda Moda</h2>
        <Form.Select
          style={{ maxWidth: '200px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="todas">Todas las categorías</option>
          <option value="ropa">Ropa</option>
          <option value="calzado">Calzado</option>
          <option value="accesorios">Accesorios</option>
        </Form.Select>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" />
          <p className="mt-2">Conectando con Render...</p>
        </div>
      ) : filtered.length === 0 ? (
        <Alert variant="info">No hay productos disponibles en esta categoría.</Alert>
      ) : (
        <Row xs={1} md={3} className="g-4">
          {filtered.map((product) => (
            <Col key={product._id}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Card.Title className="mb-0">{product.name}</Card.Title>
                      <Badge bg="secondary">{product.category}</Badge>
                    </div>
                    <Card.Text className="text-muted small">
                      {product.description || 'Producto de temporada'}
                    </Card.Text>
                    <p className="mb-1"><strong>Talla:</strong> {product.size || 'N/A'}</p>
                    <p className="mb-2"><strong>Stock:</strong> {product.stock}</p>
                  </div>
                  <div>
                    <h5 className="text-primary mb-3">${Number(product.price).toLocaleString()}</h5>
                    <Button
                      variant="dark"
                      className="w-100"
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product)}
                    >
                      {product.stock > 0 ? 'Agregar al carrito' : 'Sin stock'}
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}
