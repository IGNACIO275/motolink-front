import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiUpload, FiTrash2 } from 'react-icons/fi';
import { repuestoService, categoriaService, motoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Vendedor.css';

const EditarProducto = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [motos, setMotos] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    condition: 'new',
    brand: '',
    categoria_id: '',
    motos_compatibles: []
  });
  const [imagenes, setImagenes] = useState([]);
  const [imagenesExistentes, setImagenesExistentes] = useState([]);
  const [imagenesPreview, setImagenesPreview] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
  try {
    setLoading(true);
    console.log('🔄 Cargando datos para editar producto ID:', id);
    
    // Cargar categorías y motos
    const [categoriasRes, motosRes, productoRes] = await Promise.all([
      categoriaService.getAll().catch(err => {
        console.error('Error categorías:', err);
        return { data: [] };
      }),
      motoService.getAll().catch(err => {
        console.error('Error motos:', err);
        return { data: [] };
      }),
      repuestoService.getById(id)
    ]);

    console.log('📥 Producto respuesta:', productoRes);
    
    // Extraer categorías
    const categoriasData = categoriasRes.data || categoriasRes || [];
    setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
    
    // Extraer motos
    const motosData = motosRes.data || motosRes || [];
    setMotos(Array.isArray(motosData) ? motosData : []);
    
    // Extraer producto - la respuesta tiene 'data' y dentro los datos
    const producto = productoRes.data || productoRes;
    console.log('📦 Producto extraído:', producto);
    
    // Extraer motos compatibles de la respuesta
    let motosCompatiblesIds = [];
    if (producto.compatibilidades && Array.isArray(producto.compatibilidades)) {
      motosCompatiblesIds = producto.compatibilidades.map(c => c.moto_id);
    }
    
    // Llenar formulario con datos del producto
    setFormData({
      name: producto.name || '',
      description: producto.description || '',
      price: producto.price || '',
      stock: producto.stock || '',
      condition: producto.condition || 'new',
      brand: producto.brand || '',
      categoria_id: producto.categoria_id || '',
      motos_compatibles: motosCompatiblesIds
    });

    // Cargar imágenes si existen
    if (producto.imagenes) {
      setImagenesExistentes(producto.imagenes);
    }

    toast.success('Producto cargado correctamente');

  } catch (error) {
    console.error('❌ Error cargando datos:', error);
    if (error.response) {
      console.error('❌ Respuesta error:', error.response.data);
      toast.error(`Error: ${error.response.data.message || 'Error al cargar el producto'}`);
    } else {
      toast.error('Error al cargar el producto');
    }
    navigate('/vendedor/mis-productos');
  } finally {
    setLoading(false);
  }
};
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleMotoChange = (motoId) => {
    setFormData(prev => {
      const motos = prev.motos_compatibles.includes(motoId)
        ? prev.motos_compatibles.filter(id => id !== motoId)
        : [...prev.motos_compatibles, motoId];
      return { ...prev, motos_compatibles: motos };
    });
  };

  const handleImagenChange = (e) => {
    const files = Array.from(e.target.files);
    const nuevasImagenes = [...imagenes, ...files].slice(0, 5);
    const nuevasPreviews = nuevasImagenes.map(file => URL.createObjectURL(file));
    
    setImagenes(nuevasImagenes);
    setImagenesPreview(nuevasPreviews);
  };

  const eliminarImagenExistente = async (imagenId) => {
    if (window.confirm('¿Eliminar esta imagen?')) {
      try {
        // Aquí iría la llamada a la API para eliminar la imagen
        setImagenesExistentes(prev => prev.filter(img => img.id !== imagenId));
        toast.success('Imagen eliminada');
      } catch (error) {
        toast.error('Error al eliminar imagen');
      }
    }
  };

  const eliminarImagenNueva = (index) => {
    const nuevasImagenes = imagenes.filter((_, i) => i !== index);
    const nuevasPreviews = imagenesPreview.filter((_, i) => i !== index);
    
    URL.revokeObjectURL(imagenesPreview[index]);
    setImagenes(nuevasImagenes);
    setImagenesPreview(nuevasPreviews);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'El nombre es requerido';
    if (!formData.description) newErrors.description = 'La descripción es requerida';
    if (!formData.price) newErrors.price = 'El precio es requerido';
    else if (formData.price <= 0) newErrors.price = 'El precio debe ser mayor a 0';
    if (!formData.stock) newErrors.stock = 'El stock es requerido';
    else if (formData.stock < 0) newErrors.stock = 'El stock no puede ser negativo';
    if (!formData.categoria_id) newErrors.categoria_id = 'Selecciona una categoría';
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('stock', formData.stock);
      formDataToSend.append('condition', formData.condition);
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('categoria_id', formData.categoria_id);
      
      // Agregar imágenes nuevas
      imagenes.forEach((imagen, index) => {
        formDataToSend.append(`imagenes[${index}]`, imagen);
      });
      
      // Agregar motos compatibles
      formData.motos_compatibles.forEach((motoId, index) => {
        formDataToSend.append(`motos_compatibles[${index}]`, motoId);
      });

      // Enviar a la API
      await repuestoService.update(id, formDataToSend);
      
      toast.success('Producto actualizado exitosamente');
      navigate('/vendedor/mis-productos');
      
    } catch (error) {
      console.error('Error actualizando producto:', error);
      toast.error('Error al actualizar el producto');
    } finally {
      setSaving(false);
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
    <div className="vendedor-page">
      <div className="container">
        <h1 className="page-title">Editar Producto</h1>

        <form onSubmit={handleSubmit} className="publicar-form">
          <div className="form-grid">
            <div className="form-left">
              <div className="form-group">
                <label>Nombre del producto *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Descripción *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  className={errors.description ? 'error' : ''}
                />
                {errors.description && <span className="error-message">{errors.description}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Precio ($) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={errors.price ? 'error' : ''}
                  />
                  {errors.price && <span className="error-message">{errors.price}</span>}
                </div>

                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                    className={errors.stock ? 'error' : ''}
                  />
                  {errors.stock && <span className="error-message">{errors.stock}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Condición</label>
                  <select name="condition" value={formData.condition} onChange={handleChange}>
                    <option value="new">Nuevo</option>
                    <option value="used">Usado</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Marca</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Ej: Honda, Yamaha"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Categoría *</label>
                <select 
                  name="categoria_id" 
                  value={formData.categoria_id} 
                  onChange={handleChange}
                  className={errors.categoria_id ? 'error' : ''}
                >
                  <option value="">Seleccionar categoría</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </select>
                {errors.categoria_id && <span className="error-message">{errors.categoria_id}</span>}
              </div>
            </div>

            <div className="form-right">
              {/* Imágenes existentes */}
              {imagenesExistentes.length > 0 && (
                <div className="form-group">
                  <label>Imágenes actuales</label>
                  <div className="imagenes-grid">
                    {imagenesExistentes.map(img => (
                      <div key={img.id} className="imagen-item">
                        <img src={img.url} alt="Producto" />
                        <button
                          type="button"
                          className="btn-eliminar-imagen"
                          onClick={() => eliminarImagenExistente(img.id)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Subir nuevas imágenes */}
              <div className="form-group">
                <label>Agregar nuevas imágenes</label>
                <div className="imagenes-upload">
                  {imagenesPreview.map((preview, index) => (
                    <div key={index} className="imagen-preview">
                      <img src={preview} alt={`Preview ${index + 1}`} />
                      <button 
                        type="button" 
                        className="remove-imagen"
                        onClick={() => eliminarImagenNueva(index)}
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                  
                  {imagenesPreview.length + imagenesExistentes.length < 5 && (
                    <label className="upload-btn">
                      <FiUpload />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImagenChange}
                        multiple
                        style={{ display: 'none' }}
                      />
                    </label>
                  )}
                </div>
                <small>Máximo 5 imágenes en total</small>
              </div>

              {/* Motos compatibles */}
              <div className="form-group">
                <label>Motos compatibles</label>
                <div className="motos-grid">
                  {motos.map(moto => (
                    <label key={moto.id} className="moto-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.motos_compatibles.includes(moto.id)}
                        onChange={() => handleMotoChange(moto.id)}
                      />
                      <span>{moto.marca} {moto.modelo} ({moto.año})</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit" disabled={saving}>
              <FiSave /> {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button 
              type="button" 
              className="btn-cancel"
              onClick={() => navigate('/vendedor/mis-productos')}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditarProducto;