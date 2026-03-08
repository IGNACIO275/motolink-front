import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { categoriaService } from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const AdminCategorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCategoria, setEditCategoria] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: ''
  });

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      setLoading(true);
      const response = await categoriaService.getAll();
      setCategorias(response.data || []);
    } catch (error) {
      console.error('Error cargando categorías:', error);
      toast.error('Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (categoria = null) => {
    if (categoria) {
      setEditCategoria(categoria);
      setFormData({
        nombre: categoria.nombre,
        descripcion: categoria.descripcion || ''
      });
    } else {
      setEditCategoria(null);
      setFormData({ nombre: '', descripcion: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editCategoria) {
        await categoriaService.update(editCategoria.id, formData);
        toast.success('Categoría actualizada');
      } else {
        await categoriaService.create(formData);
        toast.success('Categoría creada');
      }
      
      setShowModal(false);
      cargarCategorias();
      
    } catch (error) {
      toast.error(`Error al ${editCategoria ? 'actualizar' : 'crear'} categoría`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) return;
    
    try {
      await categoriaService.delete(id);
      toast.success('Categoría eliminada');
      cargarCategorias();
    } catch (error) {
      toast.error('Error al eliminar categoría');
    }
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
        <div className="page-header">
          <h1 className="page-title">Gestión de Categorías</h1>
          <button 
            className="btn-primary"
            onClick={() => handleOpenModal()}
          >
            <FiPlus /> Nueva categoría
          </button>
        </div>

        <div className="categorias-grid">
          {categorias.map(categoria => (
            <div key={categoria.id} className="categoria-card">
              <h3>{categoria.nombre}</h3>
              <p className="categoria-descripcion">{categoria.descripcion || 'Sin descripción'}</p>
              <p className="categoria-productos">{categoria.repuestos_count || 0} productos</p>
              
              <div className="categoria-acciones">
                <button 
                  className="action-btn edit"
                  onClick={() => handleOpenModal(categoria)}
                >
                  <FiEdit2 />
                </button>
                <button 
                  className="action-btn delete"
                  onClick={() => handleDelete(categoria.id)}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editCategoria ? 'Editar categoría' : 'Nueva categoría'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-save">
                  {editCategoria ? 'Guardar cambios' : 'Crear categoría'}
                </button>
                <button 
                  type="button" 
                  className="btn-cancel"
                  onClick={() => setShowModal(false)}
                >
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

export default AdminCategorias;