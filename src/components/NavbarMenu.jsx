import { Navbar, Container, Nav, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function NavbarMenu({ cartCount = 0 }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">Tienda Moda</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Catálogo</Nav.Link>
            {user && <Nav.Link as={Link} to="/orders">Mis Órdenes</Nav.Link>}
            {user?.role === 'admin' && (
              <Nav.Link as={Link} to="/admin/products">Gestionar Productos</Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-center gap-2">
            <Nav.Link as={Link} to="/orders">
              Carrito <Badge bg="primary">{cartCount}</Badge>
            </Nav.Link>
            {user ? (
              <>
                <span className="text-light small">
                  {user.name} ({user.role})
                </span>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Salir
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-light" size="sm">
                  Iniciar sesión
                </Button>
                <Button as={Link} to="/register" variant="primary" size="sm">
                  Registrarse
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
