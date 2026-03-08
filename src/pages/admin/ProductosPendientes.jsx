import React, { useState, useEffect } from 'react';
import { FiCheck, FiX, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { repuestoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const ProductosPendientes = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      const response = await repuestoService.getPendientes();
      setProductos(response.data || []);
    } catch (error) {
      console.error('Error cargando productos:', error);
      toast.error('Error al cargar productos pendientes');
    } finally {
      setLoading(false);
    }
  };

  const aprobarProducto = async (id) => {
    try {
      await repuestoService.aprobarProducto(id);
      toast.success('Producto aprobado');
      cargarProductos();
    } catch (error) {
      toast.error('Error al aprobar producto');
    }
  };

  const rechazarProducto = async (id) => {
    if (!window.confirm('¿Estás seguro de rechazar este producto?')) return;
    
    try {
      await repuestoService.delete(id);
      toast.success('Producto rechazado');
      cargarProductos();
    } catch (error) {
      toast.error('Error al rechazar producto');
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
        <h1 className="page-title">Productos Pendientes de Aprobación</h1>

        {productos.length === 0 ? (
          <div className="no-pendientes">
            <FiCheck className="icon" />
            <h3>¡Todo al día!</h3>
            <p>No hay productos pendientes de aprobación</p>
          </div>
        ) : (
          <div className="productos-pendientes">
            {productos.map(producto => (
              <div key={producto.id} className="producto-pendiente-card">
                <div className="producto-imagen">
                  <img 
                    src={producto.imagen || '/img/placeholder.jpg'} 
                    alt={producto.name}
                    onError={(e) => e.target.src = '/img/placeholder.jpg'}
                  />
                </div>
                
                <div className="producto-info">
                  <h3>{producto.name}</h3>
                  <p className="producto-descripcion">{producto.description}</p>
                  
                  <div className="producto-detalles">
                    <span className="producto-precio">${producto.price}</span>
                    <span className="producto-categoria">{producto.categoria?.nombre}</span>
                  </div>
                  
                  <div className="producto-vendedor">
                    <strong>Vendedor:</strong> {producto.vendedor?.name}
                    <span className="producto-fecha">
                      {new Date(producto.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="producto-acciones">
                  <Link to={`/productos/${producto.id}`} className="action-btn view" target="_blank">
                    <FiEye />
                  </Link>
                  <button 
                    className="action-btn approve"
                    onClick={() => aprobarProducto(producto.id)}
                  >
                    <FiCheck />
                  </button>
                  <button 
                    className="action-btn reject"
                    onClick={() => rechazarProducto(producto.id)}
                  >
                    <FiX />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductosPendientes;