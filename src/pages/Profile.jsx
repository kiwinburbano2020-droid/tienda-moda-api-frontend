import { useState } from 'react';
import { Container, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { useAuthStore, DEFAULT_AVATAR } from '../store/useAuthStore';
import { updateUserProfile, changePassword } from '../services/shopService';

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || DEFAULT_AVATAR);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [passMessage, setPassMessage] = useState('');
  const [passError, setPassError] = useState('');

  if (!user) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('La imagen no debe superar los 3 MB.');
      return;
    }
    setError('');
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updatedUser = await updateUserProfile({
        name: name.trim() || user.name,
        avatarFile,
      });
      updateUser({
        name: updatedUser?.name || name.trim() || user.name,
        avatar: updatedUser?.avatar || user.avatar || '',
      });
      if (updatedUser?.avatar) {
        setPreview(updatedUser.avatar);
      }
      setAvatarFile(null);
      setMessage('Perfil y foto guardados en Cloudinary correctamente.');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMessage('');
    setPassError('');

    if (newPassword.length < 6) {
      setPassError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    setChangingPass(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPassMessage('Contraseña actualizada correctamente.');
    } catch (err) {
      setPassError(err.response?.data?.message || 'No se pudo actualizar la contraseña');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <Container className="py-5 d-flex justify-content-center">
      <Card className="surface-card p-4" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h3 className="serif-title fs-2 mb-0">Mi Perfil</h3>
          <Badge bg="dark" className="text-uppercase">{user.role}</Badge>
        </div>
        <p className="text-secondary small mb-4">{user.email}</p>

        {message && <Alert variant="success">{message}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        <div className="text-center mb-4">
          <img
            src={preview}
            alt={user.name}
            style={{ width: '110px', height: '110px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #18181b' }}
          />
        </div>

        <Form onSubmit={handleSave}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="profile-name">Nombre</Form.Label>
            <Form.Control
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label htmlFor="profile-avatar">Subir foto de perfil (JPG, PNG, WebP)</Form.Label>
            <Form.Control
              id="profile-avatar"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </Form.Group>

          <Button id="profile-submit" type="submit" className="btn-editorial w-100" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </Form>

        <hr className="my-4" />

        <h5 className="serif-title fs-5 mb-3">Cambiar contraseña</h5>
        {passMessage && <Alert variant="success">{passMessage}</Alert>}
        {passError && <Alert variant="danger">{passError}</Alert>}

        <Form onSubmit={handlePasswordChange}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="current-password">Contraseña actual</Form.Label>
            <Form.Control
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label htmlFor="new-password">Nueva contraseña</Form.Label>
            <Form.Control
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label htmlFor="confirm-password">Confirmar nueva contraseña</Form.Label>
            <Form.Control
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button id="password-submit" type="submit" variant="outline-dark" className="rounded-0 w-100" disabled={changingPass}>
            {changingPass ? 'Actualizando contraseña...' : 'Actualizar contraseña'}
          </Button>
        </Form>
      </Card>
    </Container>
  );
}