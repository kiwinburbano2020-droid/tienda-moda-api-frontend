import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(email, password);
    if (res.ok) {
      navigate(res.user?.role === 'admin' ? '/admin/products' : '/');
    }
  };

  return (
    <Container className="d-flex justify-content-center py-5">
      <Card style={{ maxWidth: '420px', width: '100%' }} className="surface-card p-4">
        <h3 className="serif-title fs-2 mb-1">Iniciar Sesión</h3>
        <p className="text-secondary small mb-4">Accede a tu cuenta de Tienda Moda</p>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="login-email">Correo electrónico</Form.Label>
            <Form.Control
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="correo@ejemplo.com"
            />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label htmlFor="login-password">Contraseña</Form.Label>
            <Form.Control
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="********"
            />
          </Form.Group>
          <Button id="login-submit" type="submit" className="btn-editorial w-100" disabled={loading}>
            {loading ? 'Ingresando...' : 'Entrar'}
          </Button>
        </Form>
        <div className="mt-3 text-center small text-secondary">
          ¿No tienes cuenta? <Link to="/register" className="text-dark fw-semibold">Regístrate</Link>
        </div>
      </Card>
    </Container>
  );
}
