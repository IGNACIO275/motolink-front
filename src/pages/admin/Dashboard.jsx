import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiUsers, FiPackage, FiShoppingBag, FiDollarSign, 
  FiTrendingUp, FiClock, FiCheckCircle, FiXCircle 
} from 'react-icons/fi';
import { adminService, repuestoService } from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    totalProductos: 0,
    productosPendientes: 0,
    ventasHoy: 0,
    ventasMes: 0,
    ingresosMes: 0,
    usuariosActivos: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      
      // Cargar estadísticas reales desde la API
      const [usuariosRes, productosRes, estadisticasRes] = await Promise.all([
        adminService.getUsuarios().catch(() => ({ data: [] })),
        repuestoService.getAll().catch(() => ({ data: [] })),
        adminService.getEstadisticas().catch(() => ({}))
      ]);
      
      // Procesar productos pendientes
      const pendientesRes = await repuestoService.getPendientes().catch(() => ({ data: [] }));
      
      setStats({
        totalUsuarios: usuariosRes.data?.length || 0,
        totalProductos: productosRes.data?.length || 0,
        productosPendientes: pendientesRes.data?.length || 0,
        ventasHoy: estadisticasRes.ventas_hoy || 0,
        ventasMes: estadisticasRes.ventas_mes || 0,
        ingresosMes: estadisticasRes.ingresos_mes || 0,
        usuariosActivos: usuariosRes.data?.filter(u => u.activo)?.length || 0
      });
      
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      toast.error('Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const modules = [
    {
      title: 'Usuarios',
      icon: <FiUsers />,
      description: 'Gestionar usuarios del sistema',
      link: '/admin/usuarios',
      color: '#3498db',
      stats: `${stats.totalUsuarios} totales`
    },
    {
      title: 'Productos',
      icon: <FiPackage />,
      description: 'Administrar catálogo de productos',
      link: '/admin/productos-pendientes',
      color: '#9b59b6',
      stats: `${stats.productosPendientes} pendientes`
    },
    {
      title: 'Categorías',
      icon: <FiShoppingBag />,
      description: 'Gestionar categorías',
      link: '/admin/categorias',
      color: '#e67e22',
      stats: 'Categorías'
    },
    {
      title: 'Motos',
      icon: <FiTrendingUp />,
      description: 'Administrar marcas y modelos',
      link: '/admin/motos',
      color: '#27ae60',
      stats: 'Modelos'
    },
    {
      title: 'Ventas',
      icon: <FiDollarSign />,
      description: 'Reportes de ventas',
      link: '/admin/ventas',
      color: '#f1c40f',
      stats: `$${stats.ingresosMes} este mes`
    }
  ];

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
        <h1 className="page-title">Panel de Administración</h1>

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-icon users">
              <FiUsers />
            </div>
            <div className="stat-content">
              <h3>Usuarios</h3>
              <p className="stat-number">{stats.totalUsuarios}</p>
              <p className="stat-trend positive">{stats.usuariosActivos} activos</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon products">
              <FiPackage />
            </div>
            <div className="stat-content">
              <h3>Productos</h3>
              <p className="stat-number">{stats.totalProductos}</p>
              <p className="stat-warning">{stats.productosPendientes} pendientes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon sales">
              <FiShoppingBag />
            </div>
            <div className="stat-content">
              <h3>Ventas hoy</h3>
              <p className="stat-number">{stats.ventasHoy}</p>
              <p className="stat-sub">{stats.ventasMes} este mes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon revenue">
              <FiDollarSign />
            </div>
            <div className="stat-content">
              <h3>Ingresos</h3>
              <p className="stat-number">${stats.ingresosMes.toFixed(2)}</p>
              <p className="stat-sub">este mes</p>
            </div>
          </div>
        </div>

        {/* Módulos Grid */}
        <h2 className="section-title">Módulos de administración</h2>
        <div className="modules-grid">
          {modules.map((module, index) => (
            <Link to={module.link} key={index} className="module-card">
              <div className="module-header" style={{ backgroundColor: module.color }}>
                {module.icon}
              </div>
              <div className="module-content">
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <span className="module-stats">{module.stats}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;