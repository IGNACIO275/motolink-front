import React, { useState, useEffect } from 'react';
import { FiDownload, FiCalendar, FiFilter, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './Vendedor.css';

const MisVentas = () => {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todas');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [estadisticas, setEstadisticas] = useState({
    totalVentas: 0,
    totalIngresos: 0,
    promedioVenta: 0,
    productoMasVendido: ''
  });

  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    try {
      setLoading(true);
      // Simular carga de ventas
      const ventasSimuladas = [
        { 
          id: 1, 
          producto: 'Pastillas de Freno', 
          cantidad: 2, 
          precio: 44.99,
          total: 89.98, 
          fecha: '2024-03-01', 
          cliente: 'Juan Pérez',
          estado: 'entregado',
          metodoPago: 'Tarjeta'
        },
        { 
          id: 2, 
          producto: 'Filtro de Aceite', 
          cantidad: 1, 
          precio: 12.99,
          total: 12.99, 
          fecha: '2024-03-01', 
          cliente: 'María García',
          estado: 'entregado',
          metodoPago: 'Efectivo'
        },
        { 
          id: 3, 
          producto: 'Cadena de Transmisión', 
          cantidad: 1, 
          precio: 89.99,
          total: 89.99, 
          fecha: '2024-02-28', 
          cliente: 'Carlos López',
          estado: 'enviado',
          metodoPago: 'Transferencia'
        },
        { 
          id: 4, 
          producto: 'Bujías', 
          cantidad: 4, 
          precio: 8.99,
          total: 35.96, 
          fecha: '2024-02-28', 
          cliente: 'Ana Martínez',
          estado: 'procesando',
          metodoPago: 'Tarjeta'
        },
        { 
          id: 5, 
          producto: 'Aceite de Motor', 
          cantidad: 2, 
          precio: 22.99,
          total: 45.98, 
          fecha: '2024-02-27', 
          cliente: 'Pedro Sánchez',
          estado: 'entregado',
          metodoPago: 'Efectivo'
        }
      ];
      
      setVentas(ventasSimuladas);
      
      // Calcular estadísticas
      const total = ventasSimuladas.reduce((acc, v) => acc + v.total, 0);
      setEstadisticas({
        totalVentas: ventasSimuladas.length,
        totalIngresos: total,
        promedioVenta: total / ventasSimuladas.length,
        productoMasVendido: 'Pastillas de Freno'
      });
    } catch (error) {
      console.error('Error cargando ventas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'entregado': return '#27ae60';
      case 'enviado': return '#3498db';
      case 'procesando': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  const filtrarVentas = () => {
    let ventasFiltradas = ventas;
    
    if (filtro !== 'todas') {
      ventasFiltradas = ventasFiltradas.filter(v => v.estado === filtro);
    }
    
    if (fechaInicio && fechaFin) {
      ventasFiltradas = ventasFiltradas.filter(v => 
        v.fecha >= fechaInicio && v.fecha <= fechaFin
      );
    }
    
    return ventasFiltradas;
  };

  const exportarCSV = () => {
    const ventasFiltradas = filtrarVentas();
    const csvContent = [
      ['ID', 'Producto', 'Cliente', 'Cantidad', 'Precio', 'Total', 'Fecha', 'Estado', 'Método de Pago'].join(','),
      ...ventasFiltradas.map(v => 
        [v.id, v.producto, v.cliente, v.cantidad, v.precio, v.total, v.fecha, v.estado, v.metodoPago].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ventas_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const ventasFiltradas = filtrarVentas();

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
        <div className="page-header">
          <h1 className="page-title">Mis Ventas</h1>
          <button onClick={exportarCSV} className="btn-export">
            <FiDownload /> Exportar CSV
          </button>
        </div>

        {/* Estadísticas */}
        <div className="ventas-stats">
          <div className="stat-card">
            <span className="stat-label">Total ventas</span>
            <span className="stat-value">{estadisticas.totalVentas}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Ingresos totales</span>
            <span className="stat-value">${estadisticas.totalIngresos.toFixed(2)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Promedio por venta</span>
            <span className="stat-value">${estadisticas.promedioVenta.toFixed(2)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Producto top</span>
            <span className="stat-value">{estadisticas.productoMasVendido}</span>
          </div>
        </div>

        {/* Filtros */}
        <div className="ventas-filtros">
          <div className="filtro-grupo">
            <FiFilter />
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="todas">Todas las ventas</option>
              <option value="procesando">Procesando</option>
              <option value="enviado">Enviado</option>
              <option value="entregado">Entregado</option>
            </select>
          </div>

          <div className="filtro-grupo">
            <FiCalendar />
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              placeholder="Fecha inicio"
            />
            <span>-</span>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              placeholder="Fecha fin"
            />
          </div>
        </div>

        {/* Tabla de ventas */}
        <div className="ventas-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Cliente</th>
                <th>Cantidad</th>
                <th>Precio</th>
                <th>Total</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Método</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventasFiltradas.map(venta => (
                <tr key={venta.id}>
                  <td>#{venta.id}</td>
                  <td>{venta.producto}</td>
                  <td>{venta.cliente}</td>
                  <td>{venta.cantidad}</td>
                  <td>${venta.precio.toFixed(2)}</td>
                  <td>${venta.total.toFixed(2)}</td>
                  <td>{venta.fecha}</td>
                  <td>
                    <span className="estado-badge" style={{ backgroundColor: getEstadoColor(venta.estado) }}>
                      {venta.estado}
                    </span>
                  </td>
                  <td>{venta.metodoPago}</td>
                  <td>
                    <Link to={`/pedidos/${venta.id}`} className="action-btn">
                      <FiEye />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {ventasFiltradas.length === 0 && (
          <div className="sin-ventas">
            <p>No hay ventas para mostrar</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MisVentas;