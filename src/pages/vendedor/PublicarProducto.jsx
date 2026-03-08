import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX, FiPlus, FiSave } from 'react-icons/fi';
import { repuestoService, categoriaService, motoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Vendedor.css';

const PublicarProducto = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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
  const [imagenesPreview, setImagenesPreview] = useState([]);
  const [errors, setErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
  try {
    setLoading(true);
    console.log('🔄 Iniciando carga de datos...');
    
    console.log('📤 Solicitando categorías...');
    const categoriasRes = await categoriaService.getAll();
    console.log('📥 Respuesta categorías:', categoriasRes);
    
    console.log('📤 Solicitando motos...');
    const motosRes = await motoService.getAll();
    console.log('📥 Respuesta motos:', motosRes);
    
    // Extraer los arrays correctamente
    const categoriasData = categoriasRes.data || categoriasRes || [];
    const motosData = motosRes.data || motosRes || [];
    
    console.log('📦 Categorías extraídas:', categoriasData);
    console.log('🏍️ Motos extraídas:', motosData);
    
    setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
    setMotos(Array.isArray(motosData) ? motosData : []);
    
    console.log('✅ Carga completada');
    
  } catch (error) {
    console.error('❌ ERROR DETALLADO:', error);
    console.error('❌ Mensaje:', error.message);
    console.error('❌ Respuesta:', error.response);
    console.error('❌ Datos:', error.response?.data);
    console.error('❌ Estado:', error.response?.status);
    
    toast.error(`Error al cargar datos: ${error.message}`);
    setCategorias([]);
    setMotos([]);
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
    const newImagenes = [...imagenes, ...files].slice(0, 5);
    const newPreviews = newImagenes.map(file => URL.createObjectURL(file));
    
    setImagenes(newImagenes);
    setImagenesPreview(newPreviews);
  };

  const removeImagen = (index) => {
    const newImagenes = imagenes.filter((_, i) => i !== index);
    const newPreviews = imagenesPreview.filter((_, i) => i !== index);
    
    URL.revokeObjectURL(imagenesPreview[index]);
    setImagenes(newImagenes);
    setImagenesPreview(newPreviews);
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'El nombre es requerido';
    if (!formData.description) newErrors.description = 'La descripción es requerida';
    if (!formData.price) newErrors.price = 'El precio es requerido';
    else if (formData.price <= 0) newErrors.price = 'El precio debe ser mayor a 0';
    if (!formData.categoria_id) newErrors.categoria_id = 'Selecciona una categoría';
    return newErrors;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.stock) newErrors.stock = 'El stock es requerido';
    else if (formData.stock < 0) newErrors.stock = 'El stock no puede ser negativo';
    if (formData.motos_compatibles.length === 0) {
      newErrors.motos = 'Selecciona al menos una moto compatible';
    }
    return newErrors;
  };

  const handleNextStep = () => {
    const stepErrors = validateStep1();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setCurrentStep(2);
    setErrors({});
  };

  const handlePrevStep = () => {
    setCurrentStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const stepErrors = validateStep2();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('stock', formData.stock);
      formDataToSend.append('condition', formData.condition);
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('categoria_id', formData.categoria_id);
      
      imagenes.forEach((imagen, index) => {
        formDataToSend.append(`imagenes[${index}]`, imagen);
      });
      
      formData.motos_compatibles.forEach((motoId, index) => {
        formDataToSend.append(`motos_compatibles[${index}]`, motoId);
      });

      await repuestoService.create(formDataToSend);
      toast.success('Producto publicado exitosamente');
      navigate('/vendedor/mis-productos');
      
    } catch (error) {
      console.error('Error publicando producto:', error);
      toast.error('Error al publicar el producto');
    } finally {
      setLoading(false);
    }
  };

  if (loading && categorias.length === 0 && motos.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="vendedor-page">
      <div className="container">
        <h1 className="page-title">Publicar nuevo producto</h1>

        <div className="publicar-progress">
          <div className={`progress-step ${currentStep >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Información básica</span>
          </div>
          <div className={`progress-line ${currentStep >= 2 ? 'active' : ''}`}></div>
          <div className={`progress-step ${currentStep >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Detalles y compatibilidad</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="publicar-form">
          {currentStep === 1 && (
            <div className="form-step">
              <div className="form-group">
                <label>Nombre del producto *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ej: Pastillas de freno delanteras"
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
                  placeholder="Describe el producto, características, material, etc."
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
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className={errors.price ? 'error' : ''}
                  />
                  {errors.price && <span className="error-message">{errors.price}</span>}
                </div>

                <div className="form-group">
                  <label>Condición</label>
                  <select name="condition" value={formData.condition} onChange={handleChange}>
                    <option value="new">Nuevo</option>
                    <option value="used">Usado</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Marca</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Ej: Honda, Yamaha, etc."
                />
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
                  {categorias.length > 0 ? (
                    categorias.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nombre || cat.name}</option>
                    ))
                  ) : (
                    <option disabled>Cargando categorías...</option>
                  )}
                </select>
                {errors.categoria_id && <span className="error-message">{errors.categoria_id}</span>}
              </div>

              <button type="button" onClick={handleNextStep} className="btn-next">
                Siguiente
              </button>
            </div>
          )}

          {currentStep === 2 && (
            <div className="form-step">
              <div className="form-group">
                <label>Stock *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className={errors.stock ? 'error' : ''}
                />
                {errors.stock && <span className="error-message">{errors.stock}</span>}
              </div>

              <div className="form-group">
                <label>Imágenes del producto (máx 5)</label>
                <div className="imagenes-upload">
                  {imagenesPreview.map((preview, index) => (
                    <div key={index} className="imagen-preview">
                      <img src={preview} alt={`Preview ${index + 1}`} />
                      <button 
                        type="button" 
                        className="remove-imagen"
                        onClick={() => removeImagen(index)}
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                  
                  {imagenesPreview.length < 5 && (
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
              </div>

              <div className="form-group">
                <label>Motos compatibles *</label>
                <div className="motos-grid">
                  {motos.length > 0 ? (
                    motos.map(moto => (
                      <label key={moto.id} className="moto-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.motos_compatibles.includes(moto.id)}
                          onChange={() => handleMotoChange(moto.id)}
                        />
                        <span>
                          {moto.brand} {moto.model} 
                          {moto.year ? ` (${moto.year})` : ''}
                          {moto.engine_cc ? ` - ${moto.engine_cc}` : ''}
                        </span>
                      </label>
                    ))
                  ) : (
                    <p className="no-motos">Cargando motos...</p>
                  )}
                </div>
                {errors.motos && <span className="error-message">{errors.motos}</span>}
              </div>

              <div className="form-actions">
                <button type="button" onClick={handlePrevStep} className="btn-prev">
                  Atrás
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  <FiSave /> {loading ? 'Publicando...' : 'Publicar producto'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default PublicarProducto;