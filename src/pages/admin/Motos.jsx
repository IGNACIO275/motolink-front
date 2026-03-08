import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import { motoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const AdminMotos = () => {
  const [motos, setMotos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMoto, setEditMoto] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroMarca, setFiltroMarca] = useState('todos');
  const [formData, setFormData] = useState({
    marca: '',
    modelo: '',
    año: '',
    cilindrada: '',
    tipo: '',
    imagen: null,
    imagenPreview: null
  });

  const tiposMoto = [
    'Deportiva',
    'Naked',
    'Cruiser',
    'Touring',
    'Adventure',
    'Scooter',
    'Enduro',
    'Custom'
  ];

  useEffect(() => {
    cargarMotos();
  }, []);

  const cargarMotos = async () => {
    try {
      setLoading(true);
      const response = await motoService.getAll();
      const motosData = response.data || [];
      setMotos(motosData);
      
      const marcasUnicas = [...new Set(motosData.map(m => m.marca))];
      setMarcas(marcasUnicas);
      
    } catch (error) {
      console.error('Error cargando motos:', error);
      toast.error('Error al cargar las motos');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (moto = null) => {
    if (moto) {
      setEditMoto(moto);
      setFormData({
        marca: moto.marca,
        modelo: moto.modelo,
        año: moto.año,
        cilindrada: moto.cilindrada,
        tipo: moto.tipo,
        imagen: null,
        imagenPreview: moto.imagen
      });
    } else {
      setEditMoto(null);
      setFormData({
        marca: '',
        modelo: '',
        año: '',
        cilindrada: '',
        tipo: '',
        imagen: null,
        imagenPreview: null
      });
    }
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        imagen: file,
        imagenPreview: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('marca', formData.marca);
      formDataToSend.append('modelo', formData.modelo);
      formDataToSend.append('año', formData.año);
      formDataToSend.append('cilindrada', formData.cilindrada);
      formDataToSend.append('tipo', formData.tipo);
      
      if (formData.imagen) {
        formDataToSend.append('imagen', formData.imagen);
      }

      if (editMoto) {
        await motoService.update(editMoto.id, formDataToSend);
        toast.success('Moto actualizada exitosamente');
      } else {
        await motoService.create(formDataToSend);
        toast.success('Moto creada exitosamente');
      }
      
      setShowModal(false);
      cargarMotos();
      
    } catch (error) {
      console.error('Error guardando moto:', error);
      toast.error(`Error al ${editMoto ? 'actualizar' : 'crear'} la moto`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta moto?')) return;
    
    try {
      await motoService.delete(id);
      toast.success('Moto eliminada exitosamente');
      cargarMotos();
    } catch (error) {
      console.error('Error eliminando moto:', error);
      toast.error('Error al eliminar la moto');
    }
  };

  const motosFiltradas = motos.filter(moto => {
    if (filtroMarca !== 'todos' && moto.marca !== filtroMarca) return false;
    if (busqueda) {
      const termino = busqueda.toLowerCase();
      return moto.marca.toLowerCase().includes(termino) ||
             moto.modelo.toLowerCase().includes(termino) ||
             moto.tipo.toLowerCase().includes(termino);
    }
    return true;
  });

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
          <h1 className="page-title">Gestión de Motos</h1>
          <button 
            className="btn-primary"
            onClick={() => handleOpenModal()}
          >
            <FiPlus /> Nueva Moto
          </button>
        </div>

        {/* Estadísticas */}
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>
              🏍️
            </div>
            <div className="stat-content">
              <h3>Total Motos</h3>
              <p className="stat-number">{motos.length}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
              🏢
            </div>
            <div className="stat-content">
              <h3>Marcas</h3>
              <p className="stat-number">{marcas.length}</p>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="admin-filters">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Buscar por marca, modelo o tipo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <FiFilter />
            <select 
              value={filtroMarca} 
              onChange={(e) => setFiltroMarca(e.target.value)}
              className="filter-select"
            >
              <option value="todos">Todas las marcas</option>
              {marcas.map(marca => (
                <option key={marca} value={marca}>{marca}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid de Motos */}
        {motosFiltradas.length === 0 ? (
          <div className="no-results">
            <p>No se encontraron motos</p>
          </div>
        ) : (
          <div className="motos-grid">
            {motosFiltradas.map(moto => (
              <div key={moto.id} className="moto-card">
                <div className="moto-imagen">
                  <img 
                    src={moto.imagen || '/img/motos/default.jpg'} 
                    alt={`${moto.marca} ${moto.modelo}`}
                    onError={(e) => e.target.src = '/img/motos/default.jpg'}
                  />
                  <div className="moto-badge">
                    {moto.año}
                  </div>
                </div>
                
                <div className="moto-info">
                  <h3>{moto.marca} {moto.modelo}</h3>
                  
                  <div className="moto-detalles">
                    <div className="detalle-item">
                      <span className="detalle-label">Cilindrada:</span>
                      <span className="detalle-value">{moto.cilindrada}</span>
                    </div>
                    
                    <div className="detalle-item">
                      <span className="detalle-label">Tipo:</span>
                      <span className="detalle-value">{moto.tipo}</span>
                    </div>
                    
                    <div className="detalle-item">
                      <span className="detalle-label">Repuestos:</span>
                      <span className="detalle-value badge">
                        {moto.repuestos_count || 0} compatibles
                      </span>
                    </div>
                  </div>

                  <div className="moto-acciones">
                    <button 
                      className="action-btn edit"
                      onClick={() => handleOpenModal(moto)}
                    >
                      <FiEdit2 /> Editar
                    </button>
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDelete(moto.id)}
                    >
                      <FiTrash2 /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-large">
            <h3>{editMoto ? 'Editar Moto' : 'Nueva Moto'}</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-grid">
                <div className="modal-left">
                  <div className="form-group">
                    <label>Marca *</label>
                    <input
                      type="text"
                      name="marca"
                      value={formData.marca}
                      onChange={handleChange}
                      placeholder="Ej: Honda, Yamaha, etc."
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Modelo *</label>
                    <input
                      type="text"
                      name="modelo"
                      value={formData.modelo}
                      onChange={handleChange}
                      placeholder="Ej: CBR 600RR, MT-07, etc."
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Año *</label>
                      <input
                        type="number"
                        name="año"
                        value={formData.año}
                        onChange={handleChange}
                        placeholder="2023"
                        min="1900"
                        max="2025"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Cilindrada *</label>
                      <input
                        type="text"
                        name="cilindrada"
                        value={formData.cilindrada}
                        onChange={handleChange}
                        placeholder="Ej: 600cc"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Tipo *</label>
                    <select
                      name="tipo"
                      value={formData.tipo}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Seleccionar tipo</option>
                      {tiposMoto.map(tipo => (
                        <option key={tipo} value={tipo}>{tipo}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="modal-right">
                  <div className="form-group">
                    <label>Imagen</label>
                    <div className="image-upload-area">
                      {formData.imagenPreview ? (
                        <div className="image-preview">
                          <img src={formData.imagenPreview} alt="Preview" />
                          <button 
                            type="button"
                            className="btn-remove-image"
                            onClick={() => setFormData(prev => ({ ...prev, imagenPreview: null, imagen: null }))}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <label className="upload-placeholder">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            style={{ display: 'none' }}
                          />
                          <span>📸</span>
                          <p>Haz clic para subir una imagen</p>
                          <small>PNG, JPG hasta 5MB</small>
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-save">
                  {editMoto ? 'Guardar cambios' : 'Crear moto'}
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

export default AdminMotos;