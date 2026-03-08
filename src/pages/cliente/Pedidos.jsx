import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiPackage, FiClock, FiCheckCircle, FiTruck, FiXCircle, FiEye } from 'react-icons/fi';
import { pedidoService } from '../../services/api';
import './Cliente.css';

const Pedidos = () => {
  const location = useLocation();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [mensaje, setMensaje] = useState(location.state?.message || '');

  useEffect(() => {
    cargarPedidos();
    if (mensaje) {
      setTimeout(() => setMensaje(''), 5000);
    }
  }, []);

  const cargarPedidos = async () => {
    try {
      setLoading(true);
      const response = await pedidoService.getMisPedidos();
      setPedidos(response.data);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'pendiente': return <FiClock className="estado-icon pendiente" />;
      case 'procesando': return <FiPackage className="estado-icon procesando" />;
      case 'enviado': return <FiTruck className="estado-icon enviado" />;
      case 'entregado': return <FiCheckCircle className="estado-icon entregado" />;
      case 'cancelado': return <FiXCircle className="estado-icon cancelado" />;
      default: return null;
    }
  };

  const getEstadoText = (estado) => {
    const estados = {
      'pendiente': 'Pendiente',
      'procesando': 'Procesando',
      'enviado': 'Enviado',
      'entregado': 'Entregado',
      'cancelado': 'Cancelado'
    };
    return estados[estado] || estado;
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return '#ffa502';
      case 'procesando': return '#3498db';
      case 'enviado': return '#9b59b6';
      case 'entregado': return '#27ae60';
      case 'cancelado': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const pedidosFiltrados = filtro === 'todos' 
    ? pedidos 
    : pedidos.filter(p => p.estado === filtro);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="pedidos-page">
      <div className="container">
        {mensaje && (
          <div className="success-message">
            {mensaje}
          </div>
        )}

        <h1 className="page-title">Mis Pedidos</h1>

        {/* Filtros */}
        <div className="pedidos-filtros">
          <button 
            className={`filtro-btn ${filtro === 'todos' ? 'active' : ''}`}
            onClick={() => setFiltro('todos')}
          >
            Todos
          </button>
          <button 
            className={`filtro-btn ${filtro === 'pendiente' ? 'active' : ''}`}
            onClick={() => setFiltro('pendiente')}
          >
            Pendientes
          </button>
          <button 
            className={`filtro-btn ${filtro === 'procesando' ? 'active' : ''}`}
            onClick={() => setFiltro('procesando')}
          >
            Procesando
          </button>
          <button 
            className={`filtro-btn ${filtro === 'enviado' ? 'active' : ''}`}
            onClick={() => setFiltro('enviado')}
          >
            Enviados
          </button>
          <button 
            className={`filtro-btn ${filtro === 'entregado' ? 'active' : ''}`}
            onClick={() => setFiltro('entregado')}
          >
            Entregados
          </button>
        </div>

        {pedidosFiltrados.length === 0 ? (
          <div className="sin-pedidos">
            <FiPackage className="empty-icon" />
            <h3>No hay pedidos</h3>
            <p>{filtro === 'todos' 
              ? 'Aún no has realizado ningún pedido' 
              : `No tienes pedidos en estado ${getEstadoText(filtro)}`}
            </p>
            <Link to="/productos" className="btn-primary">
              Comprar ahora
            </Link>
          </div>
        ) : (
          <div className="pedidos-lista">
            {pedidosFiltrados.map(pedido => (
              <div key={pedido.id} className="pedido-card">
                <div className="pedido-header">
                  <div className="pedido-info">
                    <span className="pedido-id">Pedido #{pedido.id}</span>
                    <span className="pedido-fecha">
                      {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="pedido-estado">
                    {getEstadoIcon(pedido.estado)}
                    <span style={{ color: getEstadoColor(pedido.estado) }}>
                      {getEstadoText(pedido.estado)}
                    </span>
                  </div>
                </div>

                <div className="pedido-productos">
                  {pedido.detalles?.slice(0, 3).map((detalle, index) => (
                    <div key={index} className="pedido-producto">
                      <img 
                        src={detalle.repuesto?.imagen || '/img/placeholder.jpg'} 
                        alt={detalle.repuesto?.name}
                      />
                      <div className="producto-detalle">
                        <h4>{detalle.repuesto?.name}</h4>
                        <p>Cantidad: {detalle.cantidad}</p>
                        <p>Precio: ${detalle.precio_unitario}</p>
                      </div>
                    </div>
                  ))}
                  {pedido.detalles?.length > 3 && (
                    <div className="mas-productos">
                      +{pedido.detalles.length - 3} productos más
                    </div>
                  )}
                </div>

                <div className="pedido-footer">
                  <div className="pedido-total">
                    <span>Total:</span>
                    <strong>${pedido.total}</strong>
                  </div>
                  <Link to={`/pedidos/${pedido.id}`} className="btn-ver-pedido">
                    <FiEye /> Ver detalle
                  </Link>
                </div>

                {pedido.codigo_seguimiento && (
                  <div className="seguimiento-info">
                    <FiTruck />
                    <span>Código de seguimiento: {pedido.codigo_seguimiento}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pedidos;