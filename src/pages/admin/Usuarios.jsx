import React, { useState, useEffect } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiUserCheck, FiUserX, FiShield } from 'react-icons/fi';
import { adminService } from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const AdminUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [usuarioEdit, setUsuarioEdit] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    telefono: '',
    rol: 'cliente'
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsuarios();
      setUsuarios(response.data || []);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (usuario) => {
    setUsuarioEdit(usuario);
    setFormData({
      name: usuario.name,
      email: usuario.email,
      telefono: usuario.telefono || '',
      rol: usuario.rol?.nombre || 'cliente'
    });
    setShowModal(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateUserRol(usuarioEdit.id, formData.rol);
      toast.success('Usuario actualizado');
      setShowModal(false);
      cargarUsuarios();
    } catch (error) {
      toast.error('Error al actualizar usuario');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return;
    
    try {
      await adminService.deleteUser(id);
      toast.success('Usuario eliminado');
      cargarUsuarios();
    } catch (error) {
      toast.error('Error al eliminar usuario');
    }
  };

  const handleToggleEstado = async (id, estadoActual) => {
    try {
      // Implementar según tu API
      toast.success(`Usuario ${estadoActual === 'activo' ? 'desactivado' : 'activado'}`);
      cargarUsuarios();
    } catch (error) {
      toast.error('Error al cambiar estado');
    }
  };

  const usuariosFiltrados = usuarios.filter(usuario => {
    if (filtroRol !== 'todos' && usuario.rol?.nombre !== filtroRol) return false;
    if (busqueda) {
      const termino = busqueda.toLowerCase();
      return usuario.name.toLowerCase().includes(termino) ||
             usuario.email.toLowerCase().includes(termino);
    }
    return true;
  });

  const getRolBadge = (rol) => {
    const badges = {
      admin: 'role-admin',
      vendedor: 'role-vendedor',
      cliente: 'role-cliente'
    };
    return badges[rol] || '';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container">
        <h1 className="page-title">Gestión de Usuarios</h1>

        {/* Filtros */}
        <div className="admin-filters">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select 
            value={filtroRol} 
            onChange={(e) => setFiltroRol(e.target.value)}
            className="filter-select"
          >
            <option value="todos">Todos los roles</option>
            <option value="admin">Admin</option>
            <option value="vendedor">Vendedor</option>
            <option value="cliente">Cliente</option>
          </select>
        </div>

        {/* Tabla de usuarios */}
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Teléfono</th>
                <th>Registro</th>
                <th>Pedidos</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map(usuario => (
                <tr key={usuario.id}>
                  <td>#{usuario.id}</td>
                  <td>
                    <div className="user-info">
                      <div className="user-avatar">
                        {usuario.name.charAt(0)}
                      </div>
                      <span>{usuario.name}</span>
                    </div>
                  </td>
                  <td>{usuario.email}</td>
                  <td>
                    <span className={`role-badge ${getRolBadge(usuario.rol?.nombre)}`}>
                      {usuario.rol?.nombre}
                    </span>
                  </td>
                  <td>{usuario.telefono || '-'}</td>
                  <td>{new Date(usuario.created_at).toLocaleDateString()}</td>
                  <td>{usuario.pedidos_count || 0}</td>
                  <td>
                    <button 
                      className={`status-btn ${usuario.activo ? 'activo' : 'inactivo'}`}
                      onClick={() => handleToggleEstado(usuario.id, usuario.activo ? 'activo' : 'inactivo')}
                    >
                      {usuario.activo ? <FiUserCheck /> : <FiUserX />}
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditUser(usuario)}
                      >
                        <FiEdit2 />
                      </button>
                      <select 
                        className="role-select"
                        value={usuario.rol?.nombre}
                        onChange={(e) => handleUpdateUser(usuario.id, e.target.value)}
                      >
                        <option value="cliente">Cliente</option>
                        <option value="vendedor">Vendedor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteUser(usuario.id)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de edición */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Editar usuario</h3>
            <form onSubmit={handleUpdateUser}>
              <div className="form-group">
                <label>Nombre</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={formData.email} disabled />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input 
                  type="text" 
                  value={formData.telefono} 
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Rol</label>
                <select 
                  value={formData.rol} 
                  onChange={(e) => setFormData({...formData, rol: e.target.value})}
                >
                  <option value="cliente">Cliente</option>
                  <option value="vendedor">Vendedor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-save">Guardar</button>
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsuarios;