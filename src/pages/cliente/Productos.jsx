import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiSearch, FiFilter, FiGrid, FiList, FiChevronDown } from 'react-icons/fi';
import { repuestoService, categoriaService } from '../../services/api'; // 👈 AQUÍ FALTA categoriaService
import './Cliente.css';

// ... resto del código

const Productos = () => {
  const location = useLocation();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    categoria: new URLSearchParams(location.search).get('categoria') || '',
    busqueda: '',
    precioMin: '',
    precioMax: '',
    orden: 'relevancia'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0
  });

  useEffect(() => {
    cargarCategorias();
    cargarProductos();
  }, [filters.categoria, filters.orden, pagination.currentPage]);

  const cargarCategorias = async () => {
    try {
      const response = await categoriaService.getAll();
      setCategorias(response.data);
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  };

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const params = {
        categoria_id: filters.categoria,
        search: filters.busqueda,
        precio_min: filters.precioMin,
        precio_max: filters.precioMax,
        orden: filters.orden,
        page: pagination.currentPage
      };
      
      const response = await repuestoService.getAll(params);
      setProductos(response.data.data);
      setPagination({
        currentPage: response.data.current_page,
        totalPages: response.data.last_page,
        totalItems: response.data.total
      });
    } catch (error) {
      console.error('Error cargando productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    cargarProductos();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="productos-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Catálogo de Productos</h1>
          <p className="page-description">
            {pagination.totalItems} productos disponibles
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="search-bar">
          <div className="search-input">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Buscar productos por nombre, marca o descripción..."
              value={filters.busqueda}
              onChange={(e) => setFilters(prev => ({ ...prev, busqueda: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn-search">
            Buscar
          </button>
        </form>

        {/* Toolbar */}
        <div className="products-toolbar">
          <button 
            className="filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter /> Filtros <FiChevronDown />
          </button>

          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <FiGrid />
            </button>
            <button 
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <FiList />
            </button>
          </div>

          <select 
            className="sort-select"
            value={filters.orden}
            onChange={(e) => handleFilterChange('orden', e.target.value)}
          >
            <option value="relevancia">Más relevantes</option>
            <option value="precio_asc">Menor precio</option>
            <option value="precio_desc">Mayor precio</option>
            <option value="nuevos">Más nuevos</option>
            <option value="calificacion">Mejor calificados</option>
          </select>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="filters-panel">
            <h3>Filtros</h3>
            
            <div className="filter-group">
              <label>Categoría</label>
              <select 
                value={filters.categoria}
                onChange={(e) => handleFilterChange('categoria', e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Rango de precio</label>
              <div className="price-range">
                <input
                  type="number"
                  placeholder="Mínimo"
                  value={filters.precioMin}
                  onChange={(e) => handleFilterChange('precioMin', e.target.value)}
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Máximo"
                  value={filters.precioMax}
                  onChange={(e) => handleFilterChange('precioMax', e.target.value)}
                />
              </div>
            </div>

            <button 
              className="btn-apply-filters"
              onClick={cargarProductos}
            >
              Aplicar Filtros
            </button>
          </div>
        )}

        {/* Products Grid/List */}
        {loading ? (
          <div className={`products-${viewMode} skeleton`}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="product-skeleton"></div>
            ))}
          </div>
        ) : (
          <>
            <div className={`products-${viewMode}`}>
              {productos.map(producto => (
                <div key={producto.id} className="product-card">
                  <div className="product-image">
                    <img src={producto.imagen || '/img/placeholder.jpg'} alt={producto.name} />
                    {producto.stock < 5 && (
                      <span className="stock-badge">¡Últimas {producto.stock}!</span>
                    )}
                  </div>
                  
                  <div className="product-info">
                    <h3>{producto.name}</h3>
                    
                    <div className="product-rating">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < Math.floor(producto.calificacion_promedio) ? 'star filled' : 'star'}>
                          ★
                        </span>
                      ))}
                      <span className="rating-count">({producto.total_calificaciones})</span>
                    </div>

                    <p className="product-description">{producto.description.substring(0, 100)}...</p>

                    <div className="product-meta">
                      <span className="product-brand">Marca: {producto.brand || 'Genérica'}</span>
                      <span className={`product-stock ${producto.stock === 0 ? 'out' : ''}`}>
                        {producto.stock > 0 ? `${producto.stock} disponibles` : 'Sin stock'}
                      </span>
                    </div>

                    <div className="product-footer">
                      <span className="product-price">${producto.price}</span>
                      <Link to={`/productos/${producto.id}`} className="btn-view">
                        Ver detalles
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button 
                  className="page-btn"
                  disabled={pagination.currentPage === 1}
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                >
                  Anterior
                </button>
                
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`page-btn ${pagination.currentPage === i + 1 ? 'active' : ''}`}
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button 
                  className="page-btn"
                  disabled={pagination.currentPage === pagination.totalPages}
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Productos;