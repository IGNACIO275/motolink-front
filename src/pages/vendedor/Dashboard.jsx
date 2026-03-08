import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiDollarSign, FiShoppingBag, FiTrendingUp, FiClock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { repuestoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Vendedor.css';

const VendedorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProductos: 0,
    productosActivos: 0,
    ventasMes: 0,
    gananciasMes: 0,
    pedidosPendientes: 0,
    calificacionPromedio: 0
  });
  const [ventasRecientes, setVentasRecientes] = useState([]);
  const [productosPopulares, setProductosPopulares] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Cargar productos del vendedor
      const response = await repuestoService.getMisProductos();
      console.log('📥 Respuesta productos:', response); // 👈 VER LOG
      
      // 👇 IMPORTANTE: Extraer el array de productos según la estructura de tu API
      let productos = [];
      
      // Tu API puede devolver diferentes estructuras
      if (response.data && Array.isArray(response.data)) {
        productos = response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        productos = response.data.data; // Si viene paginado
      } else if (Array.isArray(response)) {
        productos = response;
      }
      
      console.log('📦 Productos extraídos:', productos);
      
      // Calcular estadísticas
      const totalProductos = productos.length;
      const productosActivos = productos.filter(p => p.activo).length;
      const calificacionPromedio = productos.reduce((acc, p) => acc + (p.calificacion_promedio || 0), 0) / (totalProductos || 1);
      
      // Productos más vendidos (populares)
      const populares = [...productos]
        .sort((a, b) => (b.ventas || 0) - (a.ventas || 0))
        .slice(0, 5);
      
      setProductosPopulares(populares);
      
      setStats({
        totalProductos,
        productosActivos,
        ventasMes: 145, // Simulado - deberías obtener de otra API
        gananciasMes: 3250.50,
        pedidosPendientes: 8,
        calificacionPromedio: calificacionPromedio.toFixed(1)
      });

      // Ventas recientes (simuladas - deberías obtener de otra API)
      setVentasRecientes([
        { id: 1, producto: 'Pastillas de Freno', cantidad: 2, total: 89.98, fecha: '2024-03-01', cliente: 'Juan Pérez' },
        { id: 2, producto: 'Filtro de Aceite', cantidad: 1, total: 12.99, fecha: '2024-03-01', cliente: 'María García' },
        { id: 3, producto: 'Cadena de Transmisión', cantidad: 1, total: 89.99, fecha: '2024-02-28', cliente: 'Carlos López' },
        { id: 4, producto: 'Bujías', cantidad: 4, total: 35.96, fecha: '2024-02-28', cliente: 'Ana Martínez' },
        { id: 5, producto: 'Aceite de Motor', cantidad: 2, total: 45.98, fecha: '2024-02-27', cliente: 'Pedro Sánchez' }
      ]);

    } catch (error) {
      console.error('❌ Error cargando datos:', error);
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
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
        <div className="dashboard-header">
          <h1 className="page-title">
            Bienvenido, {user?.name}
          </h1>
          <p className="welcome-text">
            Aquí puedes gestionar tus productos y ventas
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon productos">
              <FiPackage />
            </div>
            <div className="stat-content">
              <h3>Productos</h3>
              <div className="stat-numbers">
                <span className="stat-main">{stats.totalProductos}</span>
                <span className="stat-sub">{stats.productosActivos} activos</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon ventas">
              <FiShoppingBag />
            </div>
            <div className="stat-content">
              <h3>Ventas del mes</h3>
              <div className="stat-numbers">
                <span className="stat-main">{stats.ventasMes}</span>
                <span className="stat-sub">pedidos</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon ganancias">
              <FiDollarSign />
            </div>
            <div className="stat-content">
              <h3>Ganancias</h3>
              <div className="stat-numbers">
                <span className="stat-main">${stats.gananciasMes}</span>
                <span className="stat-sub">este mes</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pendientes">
              <FiClock />
            </div>
            <div className="stat-content">
              <h3>Pendientes</h3>
              <div className="stat-numbers">
                <span className="stat-main">{stats.pedidosPendientes}</span>
                <span className="stat-sub">por atender</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon rating">
              <FiTrendingUp />
            </div>
            <div className="stat-content">
              <h3>Calificación</h3>
              <div className="stat-numbers">
                <span className="stat-main">{stats.calificacionPromedio}</span>
                <span className="stat-sub">/ 5.0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="quick-actions">
          <h2>Acciones rápidas</h2>
          <div className="actions-grid">
            <Link to="/vendedor/publicar" className="action-card">
              <span className="action-icon">➕</span>
              <h3>Publicar producto</h3>
              <p>Agrega un nuevo producto a tu catálogo</p>
            </Link>
            
            <Link to="/vendedor/mis-productos" className="action-card">
              <span className="action-icon">📦</span>
              <h3>Mis productos</h3>
              <p>Administra tu catálogo existente</p>
            </Link>
            
            <Link to="/vendedor/mis-ventas" className="action-card">
              <span className="action-icon">💰</span>
              <h3>Mis ventas</h3>
              <p>Revisa el historial de ventas</p>
            </Link>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Ventas recientes */}
          <div className="dashboard-card">
            <h2>Ventas recientes</h2>
            <div className="ventas-lista">
              {ventasRecientes.map(venta => (
                <div key={venta.id} className="venta-item">
                  <div className="venta-info">
                    <h4>{venta.producto}</h4>
                    <p className="venta-cliente">{venta.cliente}</p>
                    <p className="venta-fecha">{venta.fecha}</p>
                  </div>
                  <div className="venta-detalle">
                    <span className="venta-cantidad">x{venta.cantidad}</span>
                    <span className="venta-total">${venta.total}</span>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/vendedor/mis-ventas" className="ver-mas">
              Ver todas las ventas →
            </Link>
          </div>

          {/* Productos populares */}
          <div className="dashboard-card">
            <h2>Productos más vendidos</h2>
            <div className="productos-populares">
              {productosPopulares.length > 0 ? (
                productosPopulares.map((producto, index) => (
                  <div key={producto.id} className="producto-popular">
                    <span className="popular-rank">{index + 1}</span>
                    <div className="popular-info">
                      <h4>{producto.name}</h4>
                      <p>{producto.ventas || 0} ventas</p>
                    </div>
                    <span className="popular-precio">${producto.price}</span>
                  </div>
                ))
              ) : (
                <p className="sin-productos">No hay productos para mostrar</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendedorDashboard;