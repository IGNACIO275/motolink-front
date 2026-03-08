import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiMapPin, FiCamera, FiSave, FiX } from 'react-icons/fi';
import { authService } from '../../services/api';
import './Cliente.css';

const Perfil = () => {
  const { user, updateUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    telefono: user?.telefono || '',
    direccion: user?.direccion || ''
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('telefono', formData.telefono);
    formDataToSend.append('direccion', formData.direccion);
    if (avatar) {
      formDataToSend.append('avatar', avatar);
    }

    try {
      const response = await authService.updateProfile(formDataToSend);
      updateUser(response.user);
      setEditMode(false);
    } catch (error) {
      console.error('Error actualizando perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="perfil-page">
      <div className="container">
        <h1 className="page-title">Mi Perfil</h1>

        <div className="perfil-grid">
          {/* Sidebar */}
          <div className="perfil-sidebar">
            <div className="avatar-section">
              <div className="avatar-container">
                {avatarPreview ? (
                  <img src={avatarPreview} alt={user?.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {user?.name?.charAt(0)}
                  </div>
                )}
                {editMode && (
                  <label className="avatar-upload">
                    <FiCamera />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
              </div>
              <h3>{user?.name}</h3>
              <p className="user-role">{user?.rol?.nombre}</p>
            </div>

            <div className="stats-section">
              <div className="stat-item">
                <span className="stat-value">12</span>
                <span className="stat-label">Pedidos</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">$2,450</span>
                <span className="stat-label">Gastado</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">8</span>
                <span className="stat-label">Favoritos</span>
              </div>
            </div>
          </div>

          {/* Formulario */}
          <div className="perfil-content">
            {!editMode ? (
              <div className="perfil-info">
                <div className="info-group">
                  <label>
                    <FiUser /> Nombre
                  </label>
                  <p>{user?.name}</p>
                </div>

                <div className="info-group">
                  <label>
                    <FiMail /> Email
                  </label>
                  <p>{user?.email}</p>
                </div>

                <div className="info-group">
                  <label>
                    <FiPhone /> Teléfono
                  </label>
                  <p>{user?.telefono || 'No especificado'}</p>
                </div>

                <div className="info-group">
                  <label>
                    <FiMapPin /> Dirección
                  </label>
                  <p>{user?.direccion || 'No especificada'}</p>
                </div>

                <button 
                  className="btn-editar"
                  onClick={() => setEditMode(true)}
                >
                  Editar Perfil
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="perfil-form">
                <div className="form-group">
                  <label>
                    <FiUser /> Nombre
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    <FiMail /> Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="disabled"
                  />
                  <small>El email no puede modificarse</small>
                </div>

                <div className="form-group">
                  <label>
                    <FiPhone /> Teléfono
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +54 9 11 1234-5678"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <FiMapPin /> Dirección
                  </label>
                  <input
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    placeholder="Calle, número, ciudad"
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className="btn-save"
                    disabled={loading}
                  >
                    <FiSave /> {loading ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                  <button 
                    type="button" 
                    className="btn-cancel"
                    onClick={() => setEditMode(false)}
                  >
                    <FiX /> Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Perfil;