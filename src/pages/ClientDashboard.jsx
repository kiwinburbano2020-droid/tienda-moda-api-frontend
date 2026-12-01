import { useEffect, useRef, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { useSearchParams, Link } from 'react-router-dom';
import { getProducts } from '../services/shopService';

const makePlaceholder = (label, bg, accent) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="${bg}"/>
    <rect x="28" y="28" width="544" height="344" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
    <text x="300" y="185" text-anchor="middle" fill="${accent}" font-family="Georgia, serif" font-size="38" font-weight="700">${label}</text>
    <text x="300" y="228" text-anchor="middle" fill="#71717a" font-family="sans-serif" font-size="15" letter-spacing="3">TIENDA MODA</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const FALLBACK_IMAGES = {
  ropa: makePlaceholder('ROPA', '#f4f4f5', '#18181b'),
  calzado: makePlaceholder('CALZADO', '#efece6', '#27272a'),
  accesorios: makePlaceholder('ACCESORIOS', '#f5f3ef', '#3f3f46'),
};

const CATEGORY_CARDS = [
  {
    key: 'ropa',
    title: 'Ropa',
    subtitle: 'Prendas esenciales y de temporada',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80',
  },
  {
    key: 'calzado',
    title: 'Calzado',
    subtitle: 'Estilo y comodidad en cada paso',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
  },
  {
    key: 'accesorios',
    title: 'Accesorios',
    subtitle: 'Detalles que completan tu look',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  },
];

export default function ClientDashboard({ addToCart, selectedCategory, onSelectCategory }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState(null);
  const catalogRef = useRef(null);

  const activeCategory = selectedCategory || searchParams.get('cat') || 'todas';

  useEffect(() => {
    const catParam = searchParams.get('cat');
    if (catParam && onSelectCategory) {
      onSelectCategory(catParam);
    }
  }, [searchParams, onSelectCategory]);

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

  const handleSelect = (cat, shouldScroll = true) => {
    if (onSelectCategory) onSelectCategory(cat);
    setSearchParams(cat === 'todas' ? {} : { cat });
    if (shouldScroll) {
      setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleAdd = (product) => {
    addToCart(product);
    setAddedId(product._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const getFallbackForCategory = (cat) => FALLBACK_IMAGES[cat] || FALLBACK_IMAGES.ropa;

  const resolveImage = (product) => {
    const localMap = JSON.parse(localStorage.getItem('product_images') || '{}');
    const candidate = product.image || localMap[product._id];
    if (candidate && (candidate.startsWith('http://') || candidate.startsWith('https://') || candidate.startsWith('data:image/'))) {
      return candidate;
    }
    return getFallbackForCategory(product.category);
  };

  const filtered = activeCategory === 'todas'
    ? products
    : products.filter((p) => p.category === activeCategory);

  return (
    <div>
      {/* HERO EDITORIAL */}
      <section className="hero-banner">
        <Container className="py-5">
          <div style={{ maxWidth: '520px' }}>
            <p className="hero-eyebrow mb-3">NUEVA COLECCIÓN</p>
            <h1 className="hero-title mb-3">
              Tu estilo,<br />tu esencia.
            </h1>
            <p className="text-secondary mb-4" style={{ fontSize: '0.96rem', lineHeight: 1.65 }}>
              Descubre las últimas tendencias en moda y calzado.<br />
              Diseñadas para acompañarte en cada momento.
            </p>
            <Button
              className="btn-editorial"
              onClick={() => handleSelect('todas', true)}
            >
              Explorar colección &nbsp;&rarr;
            </Button>
          </div>
        </Container>
      </section>

      {/* CATEGORÍAS */}
      <Container className="py-5">
        <div className="text-center mb-4">
          <p className="hero-eyebrow mb-2">ENCUENTRA TU ESTILO</p>
          <h2 className="serif-title" style={{ fontSize: '2.2rem' }}>
            Explora nuestras categorías
          </h2>
        </div>

        <Row xs={1} md={3} className="g-4 mb-5">
          {CATEGORY_CARDS.map((item) => (
            <Col key={item.key}>
              <div
                className="category-tile"
                style={{ backgroundImage: `url("${item.image}"), linear-gradient(135deg, #27272a, #18181b)` }}
                onClick={() => handleSelect(item.key, true)}
              >
                <div className="category-tile-content">
                  <h4 className="serif-title mb-1" style={{ fontSize: '1.6rem' }}>{item.title}</h4>
                  <p className="small mb-0 opacity-75">{item.subtitle}</p>
                </div>
              </div>
            </Col>
          ))}
        </Row>

        {/* CATÁLOGO DE PRODUCTOS */}
        <div ref={catalogRef} id="catalogo-seccion" className="pt-2">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
            <div>
              <h3 className="serif-title mb-0" style={{ fontSize: '1.9rem' }}>
                Catálogo {activeCategory !== 'todas' ? `— ${activeCategory.toUpperCase()}` : ''}
              </h3>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              {['todas', 'ropa', 'calzado', 'accesorios'].map((cat) => (
                <Button
                  key={cat}
                  size="sm"
                  variant={activeCategory === cat ? 'dark' : 'outline-dark'}
                  className="rounded-0 text-capitalize"
                  onClick={() => handleSelect(cat, false)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="dark" />
              <p className="text-secondary mt-2 small">Cargando colección...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="surface-card p-5 text-center text-secondary">
              <p className="mb-2">No hay productos publicados en esta categoría todavía.</p>
              <Link to="/admin/products" className="btn btn-sm btn-dark rounded-0">
                Ir a Panel Admin para agregar productos
              </Link>
            </div>
          ) : (
            <Row xs={1} md={3} className="g-4">
              {filtered.map((product) => (
                <Col key={product._id}>
                  <Card className="product-card h-100">
                    <div style={{ height: '240px', overflow: 'hidden', backgroundColor: '#f4f4f5' }}>
                      <Card.Img
                        variant="top"
                        src={resolveImage(product)}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackForCategory(product.category);
                        }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 0 }}
                      />
                    </div>
                    <Card.Body className="d-flex flex-column justify-content-between p-4">
                      <div>
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <Card.Title className="serif-title fs-4 mb-0">{product.name}</Card.Title>
                          <Badge bg="light" text="dark" className="border text-uppercase" style={{ fontSize: '0.68rem' }}>
                            {product.category}
                          </Badge>
                        </div>
                        <Card.Text className="text-secondary small mb-3">
                          {product.description || 'Diseño exclusivo de temporada'}
                        </Card.Text>
                        <div className="d-flex justify-content-between text-secondary small mb-3">
                          <span>Talla: <strong>{product.size || 'Única'}</strong></span>
                          <span>Disponibles: <strong>{product.stock}</strong></span>
                        </div>
                      </div>
                      <div>
                        <div className="fs-5 fw-semibold mb-3">
                          ${Number(product.price).toLocaleString()}
                        </div>
                        <Button
                          className="btn-editorial w-100"
                          disabled={product.stock <= 0}
                          onClick={() => handleAdd(product)}
                        >
                          {product.stock <= 0
                            ? 'Agotado'
                            : addedId === product._id
                              ? 'Agregado a la bolsa ✓'
                              : 'Agregar a la bolsa'}
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      </Container>
    </div>
  );
}
