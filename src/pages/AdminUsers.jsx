import { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Form, Alert, Badge, Spinner, Modal } from 'react-bootstrap';
import { getUsers, updateUserById, updateUserRole } from '../services/userService';
import { useAuthStore } from '../store/useAuthStore';

export default function AdminUsers() {
  const currentUser = useAuthStore((state) => state.user);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRoleId, setSavingRoleId] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '' });
  const [savingEdit, setSavingEdit] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const list = await getUsers();
      setUsers(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpenEdit = (u) => {
    setMessage('');
    setError('');
    setEditingUser(u);
    setEditForm({ name: u.name || '', email: u.email || '' });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    setMessage('');
    setError('');
    try {
      const updated = await updateUserById(editingUser.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
      });
      setUsers((prev) => prev.map((item) => (item.id === editingUser.id ? { ...item, ...updated } : item)));
      setEditingUser(null);
      setMessage('Usuario actualizado correctamente');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el usuario');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRoleChange = async (u, nextRole) => {
    if (u.role === nextRole) return;
    setSavingRoleId(u.id);
    setMessage('');
    setError('');
    try {
      const updated = await updateUserRole(u.id, nextRole);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, ...updated } : item)));
      setMessage(`Rol de ${u.name} actualizado a ${nextRole}`);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cambiar el rol');
    } finally {
      setSavingRoleId(null);
    }
  };

  return (
    <Container className="py-4 pb-5">
      <h2 className="serif-title mb-1" style={{ fontSize: '2rem' }}>Gestión de Usuarios</h2>
      <p className="text-secondary small mb-4">Administración de cuentas y roles en Tienda Moda</p>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="surface-card p-4">
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="dark" />
          </div>
        ) : (
          <Table hover responsive className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Cambiar Rol</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = currentUser?.email && u.email && currentUser.email.toLowerCase() === u.email.toLowerCase();
                return (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <Badge bg={u.role === 'admin' ? 'dark' : 'secondary'} className="text-uppercase">
                        {u.role}
                      </Badge>
                    </td>
                    <td style={{ maxWidth: '170px' }}>
                      <Form.Select
                        size="sm"
                        value={u.role}
                        disabled={savingRoleId === u.id}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                      >
                        <option value="user" disabled={isSelf && u.role === 'admin'}>
                          user
                        </option>
                        <option value="admin">admin</option>
                      </Form.Select>
                    </td>
                    <td>
                      <Button
                        variant="outline-dark"
                        size="sm"
                        className="rounded-0"
                        onClick={() => handleOpenEdit(u)}
                      >
                        Editar
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal show={Boolean(editingUser)} onHide={() => setEditingUser(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="serif-title">Editar Usuario</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveEdit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                maxLength={120}
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                maxLength={254}
                value={editForm.email}
                onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" className="rounded-0" onClick={() => setEditingUser(null)}>
              Cancelar
            </Button>
            <Button type="submit" className="btn-editorial" disabled={savingEdit}>
              {savingEdit ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
