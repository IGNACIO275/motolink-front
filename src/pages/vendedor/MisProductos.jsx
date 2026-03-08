import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiEye, FiCopy, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { repuestoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Vendedor.css';

const MisProductos = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      console.log('🔍 Solicitando productos...');
      
      const response = await repuestoService.getMisProductos();
      console.log('📦 Respuesta completa:', response);
      
      // Extraer el array de productos según la estructura de la API
      let productosArray = [];
      
      if (response.data && Array.isArray(response.data)) {
        // Si viene como { data: [...] }
        productosArray = response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Si viene paginado: { data: { data: [...] } }
        productosArray = response.data.data;
      } else if (Array.isArray(response)) {
        // Si viene directamente como array
        productosArray = response;
      } else if (response.data && typeof response.data === 'object') {
        // Si viene como objeto con propiedades
        productosArray = [response.data];
      }
      
      console.log('✅ Productos extraídos:', productosArray);
      setProductos(productosArray);
      
    } catch (error) {
      console.error('❌ Error cargando productos:', error);
      if (error.response) {
        console.error('❌ Respuesta del error:', error.response.data);
        toast.error(`Error: ${error.response.data.message || 'Error al cargar productos'}`);
      } else {
        toast.error('Error al conectar con el servidor');
      }
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  const eliminarProducto = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      await repuestoService.delete(id);
      toast.success('Producto eliminado');
      cargarProductos();
    } catch (error) {
      console.error('Error eliminando producto:', error);
      toast.error('Error al eliminar producto');
    }
  };

  const duplicarProducto = async (producto) => {
    try {
      const nuevoProducto = {
        ...producto,
        name: `${producto.name} (copia)`,
        aprobado: false
      };
      delete nuevoProducto.id;
      delete nuevoProducto.created_at;
      delete nuevoProducto.updated_at;
      
      await repuestoService.create(nuevoProducto);
      toast.success('Producto duplicado');
      cargarProductos();
    } catch (error) {
      console.error('Error duplicando producto:', error);
      toast.error('Error al duplicar producto');
    }
  };

  const productosFiltrados = productos.filter(producto => {
    if (filtro !== 'todos') {
      if (filtro === 'aprobado' && !producto.aprobado) return false;
      if (filtro === 'pendiente' && producto.aprobado) return false;
    }
    if (busqueda && !producto.name?.toLowerCase().includes(busqueda.toLowerCase())) {
      return false;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="vendedor-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Mis Productos</h1>
          <Link to="/vendedor/publicar" className="btn-primary">
            + Publicar nuevo
          </Link>
        </div>

        {/* Filtros y búsqueda */}
        <div className="productos-filtros">
          <div className="busqueda">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          
          <div className="filtros">
            <button 
              className={`filtro-btn ${filtro === 'todos' ? 'active' : ''}`}
              onClick={() => setFiltro('todos')}
            >
              Todos
            </button>
            <button 
              className={`filtro-btn ${filtro === 'aprobado' ? 'active' : ''}`}
              onClick={() => setFiltro('aprobado')}
            >
              Aprobados
            </button>
            <button 
              className={`filtro-btn ${filtro === 'pendiente' ? 'active' : ''}`}
              onClick={() => setFiltro('pendiente')}
            >
              Pendientes
            </button>
          </div>
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="sin-productos">
            <p>No hay productos para mostrar</p>
            <Link to="/vendedor/publicar" className="btn-primary">
              Publicar mi primer producto
            </Link>
          </div>
        ) : (
          <div className="productos-grid-vendedor">
            {productosFiltrados.map(producto => (
              <div key={producto.id} className="producto-card-vendedor">
                <div className="producto-imagen">
                  <img 
                    src={producto.imagen || '/img/placeholder.jpg'} 
                    alt={producto.name}
                    onError={(e) => e.target.src = '/img/placeholder.jpg'}
                  />
                  <div className="producto-estado">
                    {producto.aprobado ? (
                      <span className="estado-badge aprobado">
                        <FiCheckCircle /> Aprobado
                      </span>
                    ) : (
                      <span className="estado-badge pendiente">
                        <FiXCircle /> Pendiente
                      </span>
                    )}
                  </div>
                </div>

                <div className="producto-info">
                  <h3>{producto.name}</h3>
                  
                  <div className="producto-meta">
                    <span className="producto-precio">${producto.price}</span>
                    <span className="producto-stock">Stock: {producto.stock}</span>
                  </div>

                  <div className="producto-rating">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < Math.floor(producto.calificacion_promedio || 0) ? 'star filled' : 'star'}>
                        ★
                      </span>
                    ))}
                    <span>({producto.total_calificaciones || 0})</span>
                  </div>

                  <div className="producto-acciones">
                    <Link to={`/vendedor/editar/${producto.id}`} className="action-btn edit">
                      <FiEdit2 />
                    </Link>
                    <Link to={`/productos/${producto.id}`} className="action-btn view" target="_blank">
                      <FiEye />
                    </Link>
                    <button 
                      onClick={() => duplicarProducto(producto)}
                      className="action-btn copy"
                    >
                      <FiCopy />
                    </button>
                    <button 
                      onClick={() => eliminarProducto(producto.id)}
                      className="action-btn delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MisProductos;