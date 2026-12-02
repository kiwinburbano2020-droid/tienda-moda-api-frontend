import { Navbar, Container, Nav, Badge, Dropdown, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore, DEFAULT_AVATAR } from '../store/useAuthStore';

export default function AppNavbar({ cartCount = 0, onSelectCategory }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const goCategory = (cat) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    }
    if (location.pathname !== '/') {
      navigate(cat === 'todas' ? '/' : `/?cat=${cat}`);
    }
  };

  return (
    <Navbar expand="lg" className="editorial-navbar py-3 sticky-top">
      <Container>
        <Navbar.Brand
          as={Link}
          to="/"
          className="text-decoration-none"
          onClick={() => goCategory('todas')}
        >
          <span className="brand-logo">MODA</span>
          <span className="brand-sub">Fashion &amp; Lifestyle</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="moda-navbar" />

        <Navbar.Collapse id="moda-navbar">
          <Nav className="mx-auto">
            <Nav.Link as={Link} to="/" onClick={() => goCategory('todas')}>
              Inicio
            </Nav.Link>
            <Nav.Link as="button" type="button" className="btn btn-link nav-link" onClick={() => goCategory('todas')}>
              Catálogo
            </Nav.Link>
            <Nav.Link as="button" type="button" className="btn btn-link nav-link" onClick={() => goCategory('ropa')}>
              Ropa
            </Nav.Link>
            <Nav.Link as="button" type="button" className="btn btn-link nav-link" onClick={() => goCategory('calzado')}>
              Calzado
            </Nav.Link>
            <Nav.Link as="button" type="button" className="btn btn-link nav-link" onClick={() => goCategory('accesorios')}>
              Accesorios
            </Nav.Link>
            {user?.role === 'admin' && (
              <>
                <Nav.Link as={Link} to="/admin/products" className="fw-semibold">
                  Admin
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/users" className="fw-semibold">
                  Usuarios
                </Nav.Link>
              </>
            )}
          </Nav>

          <Nav className="align-items-center gap-2">
            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle
                  id="user-menu-toggle"
                  variant="link"
                  className="text-dark text-decoration-none p-0 d-flex align-items-center gap-2"
                >
                  <img
                    src={user.avatar || DEFAULT_AVATAR}
                    alt={user.name}
                    style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #d4d4d8' }}
                  />
                  <span className="small fw-medium">{user.name}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>{user.email} ({user.role})</Dropdown.Header>
                  <Dropdown.Item as={Link} to="/profile">Mi Perfil / Foto</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/orders">Mis Órdenes</Dropdown.Item>
                  {user.role === 'admin' && (
                    <>
                      <Dropdown.Item as={Link} to="/admin/products">Gestionar Productos</Dropdown.Item>
                      <Dropdown.Item as={Link} to="/admin/users">Gestionar Usuarios</Dropdown.Item>
                    </>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item id="logout-btn" onClick={handleLogout} className="text-danger">
                    Cerrar sesión
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-dark" size="sm" className="rounded-0">
                  Iniciar sesión
                </Button>
                <Button as={Link} to="/register" className="btn-editorial btn-sm" size="sm">
                  Registrarse
                </Button>
              </>
            )}

            <Nav.Link as={Link} to="/orders" className="p-1 position-relative ms-1" title="Bolsa y órdenes">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M6 7h12l1 13H5L6 7z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
              {cartCount > 0 && (
                <Badge bg="dark" pill className="position-absolute top-0 start-100 translate-middle" style={{ fontSize: '0.65rem' }}>
                  {cartCount}
                </Badge>
              )}
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
