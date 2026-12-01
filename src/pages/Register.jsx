import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(name, email, password);
    if (res.ok) {
      navigate('/');
    }
  };

  return (
    <Container className="d-flex justify-content-center py-5">
      <Card style={{ maxWidth: '420px', width: '100%' }} className="surface-card p-4">
        <h3 className="serif-title fs-2 mb-1">Crear Cuenta</h3>
        <p className="text-secondary small mb-4">Registro de cliente en Tienda Moda</p>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="register-name">Nombre completo</Form.Label>
            <Form.Control
              id="register-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Poner nombre"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="register-email">Correo electrónico</Form.Label>
            <Form.Control
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="correo@ejemplo.com"
            />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label htmlFor="register-password">Contraseña</Form.Label>
            <Form.Control
              id="register-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Mínimo 6 caracteres"
            />
          </Form.Group>
          <Button id="register-submit" type="submit" className="btn-editorial w-100" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </Button>
        </Form>
        <div className="mt-3 text-center small text-secondary">
          ¿Ya tienes cuenta? <Link to="/login" className="text-dark fw-semibold">Inicia sesión</Link>
        </div>
      </Card>
    </Container>
  );
}

