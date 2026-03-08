import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiShare2, FiCheck, FiTruck, FiShield, FiStar } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { repuestoService, calificacionService, carritoService } from '../../services/api';
import './Cliente.css';

const ProductoDetalle = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [calificaciones, setCalificaciones] = useState([]);
  const [puedeCalificar, setPuedeCalificar] = useState(false);
  const [calificacionUsuario, setCalificacionUsuario] = useState({
    calificacion: 5,
    comentario: ''
  });
  const [showCalificarForm, setShowCalificarForm] = useState(false);
  const [enWishlist, setEnWishlist] = useState(false);

  useEffect(() => {
    cargarProducto();
    cargarCalificaciones();
    if (isAuthenticated) {
      verificarPuedeCalificar();
      verificarWishlist();
    }
  }, [id, isAuthenticated]);

  const cargarProducto = async () => {
    try {
      const response = await repuestoService.getById(id);
      setProducto(response.data);
    } catch (error) {
      console.error('Error cargando producto:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarCalificaciones = async () => {
    try {
      const response = await calificacionService.getByProducto(id);
      setCalificaciones(response.data.data);
    } catch (error) {
      console.error('Error cargando calificaciones:', error);
    }
  };

  const verificarPuedeCalificar = async () => {
    try {
      const response = await calificacionService.puedeCalificar(id);
      setPuedeCalificar(response.puede_calificar);
    } catch (error) {
      console.error('Error verificando calificación:', error);
    }
  };

  const verificarWishlist = async () => {
    // Implementar verificación de wishlist
  };

  const agregarAlCarrito = async () => {
    if (!isAuthenticated) {
      // Redirigir a login
      return;
    }

    try {
      await carritoService.addItem({
        repuesto_id: producto.id,
        cantidad: cantidad
      });
      // Mostrar notificación
    } catch (error) {
      console.error('Error agregando al carrito:', error);
    }
  };

  const toggleWishlist = async () => {
    if (!isAuthenticated) return;
    
    try {
      // Implementar toggle wishlist
      setEnWishlist(!enWishlist);
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  const enviarCalificacion = async (e) => {
    e.preventDefault();
    try {
      await calificacionService.create({
        repuesto_id: producto.id,
        calificacion: calificacionUsuario.calificacion,
        comentario: calificacionUsuario.comentario
      });
      setShowCalificarForm(false);
      cargarCalificaciones();
      verificarPuedeCalificar();
    } catch (error) {
      console.error('Error enviando calificación:', error);
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  if (!producto) {
    return <div className="not-found">Producto no encontrado</div>;
  }

  return (
    <div className="producto-detalle-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Inicio</Link> / 
          <Link to="/productos">Productos</Link> / 
          <span>{producto.name}</span>
        </div>

        <div className="producto-detalle">
          {/* Galería de imágenes */}
          <div className="producto-gallery">
            <div className="main-image">
              <img 
                src={producto.imagenes?.[selectedImage]?.url || producto.imagen || '/img/placeholder.jpg'} 
                alt={producto.name} 
              />
            </div>
            {producto.imagenes && producto.imagenes.length > 1 && (
              <div className="thumbnail-grid">
                {producto.imagenes.map((img, index) => (
                  <button
                    key={index}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={img.url} alt={`${producto.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información del producto */}
          <div className="producto-info-detalle">
            <h1>{producto.name}</h1>
            
            <div className="producto-rating-summary">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={i < Math.floor(producto.calificacion_promedio) ? 'star filled' : 'star'}>
                    ★
                  </span>
                ))}
              </div>
              <span className="rating-value">{producto.calificacion_promedio.toFixed(1)}</span>
              <span className="rating-count">({producto.total_calificaciones} calificaciones)</span>
            </div>

            <p className="producto-description">{producto.description}</p>

            <div className="producto-meta-detalle">
              <div className="meta-item">
                <strong>Marca:</strong> {producto.brand || 'Genérica'}
              </div>
              <div className="meta-item">
                <strong>Condición:</strong> 
                <span className={`condition-badge ${producto.condition}`}>
                  {producto.condition === 'new' ? 'Nuevo' : 'Usado'}
                </span>
              </div>
              <div className="meta-item">
                <strong>Categoría:</strong> {producto.categoria?.nombre}
              </div>
            </div>

            {/* Compatibilidad con motos */}
            {producto.compatibilidades && producto.compatibilidades.length > 0 && (
              <div className="compatibilidad-section">
                <h3>Motos compatibles:</h3>
                <div className="motos-compatibles">
                  {producto.compatibilidades.map(comp => (
                    <span key={comp.id} className="moto-badge">
                      {comp.moto.marca} {comp.moto.modelo} ({comp.moto.año})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Precio y stock */}
            <div className="producto-precio-section">
              <div className="producto-precio-detalle">
                <span className="label">Precio:</span>
                <span className="value">${producto.price}</span>
              </div>
              
              <div className="producto-stock-detalle">
                <span className="label">Stock:</span>
                <span className={`value ${producto.stock === 0 ? 'out' : ''}`}>
                  {producto.stock > 0 ? `${producto.stock} unidades` : 'Agotado'}
                </span>
              </div>
            </div>

            {/* Beneficios */}
            <div className="beneficios">
              <div className="beneficio">
                <FiTruck />
                <span>Envío gratis a todo el país</span>
              </div>
              <div className="beneficio">
                <FiShield />
                <span>Garantía de 30 días</span>
              </div>
            </div>

            {/* Acciones */}
            <div className="producto-acciones-detalle">
              <div className="cantidad-selector">
                <button 
                  onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                  disabled={cantidad <= 1}
                >
                  -
                </button>
                <span>{cantidad}</span>
                <button 
                  onClick={() => setCantidad(Math.min(producto.stock, cantidad + 1))}
                  disabled={cantidad >= producto.stock}
                >
                  +
                </button>
              </div>

              <button 
                className="btn-comprar-detalle"
                onClick={agregarAlCarrito}
                disabled={producto.stock === 0}
              >
                <FiShoppingCart /> Agregar al Carrito
              </button>

              <button 
                className={`btn-wishlist ${enWishlist ? 'active' : ''}`}
                onClick={toggleWishlist}
              >
                <FiHeart />
              </button>

              <button className="btn-share">
                <FiShare2 />
              </button>
            </div>
          </div>
        </div>

        {/* Sección de calificaciones */}
        <div className="calificaciones-section">
          <h2>Calificaciones del producto</h2>

          {isAuthenticated && puedeCalificar && !showCalificarForm && (
            <button 
              className="btn-calificar"
              onClick={() => setShowCalificarForm(true)}
            >
              Calificar este producto
            </button>
          )}

          {showCalificarForm && (
            <form onSubmit={enviarCalificacion} className="calificar-form">
              <h3>Escribe tu calificación</h3>
              
              <div className="estrellas-input">
                <label>Calificación:</label>
                <div className="estrellas-selector">
                  {[1,2,3,4,5].map(star => (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${star <= calificacionUsuario.calificacion ? 'active' : ''}`}
                      onClick={() => setCalificacionUsuario(prev => ({ ...prev, calificacion: star }))}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Comentario:</label>
                <textarea
                  value={calificacionUsuario.comentario}
                  onChange={(e) => setCalificacionUsuario(prev => ({ ...prev, comentario: e.target.value }))}
                  placeholder="Comparte tu experiencia con este producto..."
                  rows="4"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-enviar">Enviar calificación</button>
                <button 
                  type="button" 
                  className="btn-cancelar"
                  onClick={() => setShowCalificarForm(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="calificaciones-lista">
            {calificaciones.length > 0 ? (
              calificaciones.map(cal => (
                <div key={cal.id} className="calificacion-item">
                  <div className="calificacion-header">
                    <div className="usuario-info">
                      <div className="usuario-avatar">
                        {cal.user.avatar ? (
                          <img src={cal.user.avatar} alt={cal.user.name} />
                        ) : (
                          <span>{cal.user.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="usuario-datos">
                        <span className="usuario-nombre">{cal.user.name}</span>
                        <span className="calificacion-fecha">
                          {new Date(cal.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="calificacion-estrellas">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < cal.calificacion ? 'star filled' : 'star'}>
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  {cal.comentario && (
                    <p className="calificacion-comentario">{cal.comentario}</p>
                  )}
                </div>
              ))
            ) : (
              <p className="sin-calificaciones">
                Este producto aún no tiene calificaciones. ¡Sé el primero en calificarlo!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductoDetalle;