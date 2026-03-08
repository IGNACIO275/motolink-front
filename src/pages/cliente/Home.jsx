import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiArrowRight, FiStar, FiTruck, FiShield, FiHeadphones, 
  FiSearch, FiTrendingUp, FiAward, FiClock, FiChevronRight,
  FiShoppingBag, FiTool, FiBattery, FiCpu, FiPackage, FiUsers
} from 'react-icons/fi';
import { repuestoService, categoriaService } from '../../services/api';
import toast from 'react-hot-toast';
import './Cliente.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    products: 0,
    customers: 0,
    brands: 0,
    satisfaction: 98
  });

  useEffect(() => {
    cargarDatosInicio();
  }, []);

  const cargarDatosInicio = async () => {
    try {
      setLoading(true);
      
      console.log('🔄 Cargando datos de inicio...');
      
      // Cargar productos destacados (aprobados y con stock)
      let productosDestacados = [];
      let productosRecientes = [];
      let categoriasList = [];
      
      try {
        const productosResponse = await repuestoService.getAll({ 
          limit: 8,
          orden: 'destacados'
        });
        
        console.log('📥 Respuesta productos:', productosResponse);
        
        // Extraer productos según la estructura de la API
        if (productosResponse.data && Array.isArray(productosResponse.data)) {
          productosDestacados = productosResponse.data;
        } else if (productosResponse.data && productosResponse.data.data && Array.isArray(productosResponse.data.data)) {
          productosDestacados = productosResponse.data.data;
        } else if (Array.isArray(productosResponse)) {
          productosDestacados = productosResponse;
        }
        
        // Productos recientes (mismos destacados por ahora)
        productosRecientes = productosDestacados.slice(0, 4);
        
      } catch (error) {
        console.warn('⚠️ Error cargando productos de la API, usando datos de ejemplo:', error);
      }
      
      try {
        const categoriasResponse = await categoriaService.getAll();
        console.log('📥 Respuesta categorías:', categoriasResponse);
        
        if (categoriasResponse.data && Array.isArray(categoriasResponse.data)) {
          categoriasList = categoriasResponse.data;
        } else if (Array.isArray(categoriasResponse)) {
          categoriasList = categoriasResponse;
        }
      } catch (error) {
        console.warn('⚠️ Error cargando categorías de la API, usando datos de ejemplo:', error);
      }
      
      // Si no hay datos de la API, usar datos de ejemplo
      if (productosDestacados.length === 0) {
        productosDestacados = [
          { 
            id: 1, 
            name: 'Pastillas de Freno Cerámicas', 
            price: 89.99, 
            original_price: 129.99,
            image: '/img/products/brake-pads.jpg', 
            calificacion_promedio: 4.5,
            total_calificaciones: 128,
            discount: 30,
            brand: 'Brembo',
            stock: 15
          },
          { 
            id: 2, 
            name: 'Filtro de Aceite Premium', 
            price: 24.99, 
            original_price: 34.99,
            image: '/img/products/oil-filter.jpg', 
            calificacion_promedio: 4.8,
            total_calificaciones: 256,
            discount: 28,
            brand: 'Bosch',
            stock: 42
          },
          { 
            id: 3, 
            name: 'Cadena de Transmisión Reforzada', 
            price: 89.99, 
            original_price: 119.99,
            image: '/img/products/chain.jpg', 
            calificacion_promedio: 4.3,
            total_calificaciones: 89,
            discount: 25,
            brand: 'DID',
            stock: 8
          },
          { 
            id: 4, 
            name: 'Kit de Bujías Iridium', 
            price: 45.99, 
            original_price: 59.99,
            image: '/img/products/spark-plug.jpg', 
            calificacion_promedio: 4.6,
            total_calificaciones: 312,
            discount: 23,
            brand: 'NGK',
            stock: 27
          }
        ];
        
        productosRecientes = [
          { id: 5, name: 'Amortiguador Trasero', price: 129.99, image: '/img/products/shock.jpg', calificacion_promedio: 4.2, brand: 'Öhlins' },
          { id: 6, name: 'Manillar Deportivo', price: 79.99, image: '/img/products/handlebar.jpg', calificacion_promedio: 4.7, brand: 'Renthal' },
          { id: 7, name: 'Escape Completo', price: 349.99, image: '/img/products/exhaust.jpg', calificacion_promedio: 4.9, brand: 'Akrapovic' },
          { id: 8, name: 'Neumático Deportivo', price: 189.99, image: '/img/products/tire.jpg', calificacion_promedio: 4.4, brand: 'Michelin' }
        ];
      }
      
      if (categoriasList.length === 0) {
        categoriasList = [
          { id: 1, name: 'Sistema de Frenos', icon: '🛞', count: 245 },
          { id: 2, name: 'Motor', icon: '⚙️', count: 189 },
          { id: 3, name: 'Transmisión', icon: '⛓️', count: 156 },
          { id: 4, name: 'Eléctrico', icon: '🔋', count: 203 },
          { id: 5, name: 'Carrocería', icon: '🏍️', count: 178 },
          { id: 6, name: 'Accesorios', icon: '🧢', count: 312 }
        ];
      }
      
      setFeaturedProducts(productosDestacados);
      setRecentProducts(productosRecientes);
      setCategories(categoriasList);
      
      // Calcular estadísticas
      setStats({
        products: 12500,
        customers: 8540,
        brands: 45,
        satisfaction: 98
      });
      
    } catch (error) {
      console.error('❌ Error cargando datos de inicio:', error);
      toast.error('Error al cargar productos destacados');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: <FiTruck />, title: 'Envío Gratis', description: 'En compras mayores a $100' },
    { icon: <FiShield />, title: 'Productos Originales', description: '100% garantizados' },
    { icon: <FiHeadphones />, title: 'Soporte 24/7', description: 'Atención personalizada' },
    { icon: <FiAward />, title: 'Mejor Precio', description: 'Garantizado' }
  ];

  const statsData = [
    { icon: <FiPackage />, value: stats.products.toLocaleString(), label: 'Productos' },
    { icon: <FiUsers />, value: stats.customers.toLocaleString(), label: 'Clientes' },
    { icon: <FiTrendingUp />, value: stats.brands, label: 'Marcas' },
    { icon: <FiStar />, value: `${stats.satisfaction}%`, label: 'Satisfacción' }
  ];

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<span key={i} className="star filled">★</span>);
      } else {
        stars.push(<span key={i} className="star">★</span>);
      }
    }
    return stars;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/productos?search=${encodeURIComponent(searchTerm)}`;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando productos destacados...</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Section con buscador */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            Encuentra los mejores <span className="highlight">repuestos</span> para tu moto
          </h1>
          <p className="hero-subtitle">
            Más de {stats.products.toLocaleString()} productos disponibles para todas las marcas y modelos
          </p>
          
          {/* Mensaje de bienvenida para usuarios autenticados */}
          {isAuthenticated && (
            <div className="welcome-message">
              <h3>¡Bienvenido de nuevo, {user?.name}!</h3>
              <p>Explora nuestro catálogo y encuentra los mejores repuestos</p>
            </div>
          )}
          
          {/* Barra de búsqueda */}
          <form onSubmit={handleSearch} className="hero-search">
            <div className="search-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Busca por producto, marca o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="search-btn">
                Buscar <FiArrowRight />
              </button>
            </div>
          </form>
          
          <div className="hero-buttons">
            <Link to="/productos" className="btn-primary">
              Explorar Catálogo <FiArrowRight />
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn-secondary">
                Crear Cuenta
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {statsData.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-content">
                  <h3 className="stat-value">{stat.value}</h3>
                  <p className="stat-label">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">¿Por qué elegirnos?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Productos Destacados</h2>
            <Link to="/productos" className="view-all">
              Ver todos <FiChevronRight />
            </Link>
          </div>
          
          {featuredProducts.length === 0 ? (
            <p className="no-products">No hay productos destacados disponibles</p>
          ) : (
            <div className="products-grid">
              {featuredProducts.map(product => (
                <div key={product.id} className="product-card">
                  {product.discount > 0 && (
                    <div className="product-badge">-{product.discount}%</div>
                  )}
                  <div className="product-image">
                    <img 
                      src={product.image || '/img/placeholder.jpg'} 
                      alt={product.name}
                      onError={(e) => e.target.src = '/img/placeholder.jpg'}
                    />
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="product-brand">{product.brand || 'MotoParts'}</p>
                    
                    <div className="product-rating">
                      <div className="stars">
                        {renderStars(product.calificacion_promedio || 0)}
                      </div>
                      <span className="rating-count">
                        ({product.total_calificaciones || 0})
                      </span>
                    </div>

                    <div className="product-price">
                      {product.original_price && (
                        <span className="original-price">
                          ${product.original_price}
                        </span>
                      )}
                      <span className="current-price">
                        ${product.price}
                      </span>
                    </div>

                    <div className="stock-info">
                      {product.stock > 0 ? (
                        <span className="in-stock">
                          {product.stock < 5 ? `¡Últimas ${product.stock}!` : 'En stock'}
                        </span>
                      ) : (
                        <span className="out-of-stock">Sin stock</span>
                      )}
                    </div>

                    <Link to={`/productos/${product.id}`} className="btn-view">
                      Ver Detalles
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Productos Recientes */}
      <section className="recent-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Productos Recientes</h2>
            <Link to="/productos?orden=recientes" className="view-all">
              Ver todos <FiChevronRight />
            </Link>
          </div>
          
          <div className="recent-grid">
            {recentProducts.map(product => (
              <Link to={`/productos/${product.id}`} key={product.id} className="recent-card">
                <div className="recent-image">
                  <img 
                    src={product.image || '/img/placeholder.jpg'} 
                    alt={product.name}
                    onError={(e) => e.target.src = '/img/placeholder.jpg'}
                  />
                </div>
                <div className="recent-info">
                  <h4>{product.name}</h4>
                  <p className="recent-brand">{product.brand || 'MotoParts'}</p>
                  <p className="recent-price">${product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Categorías Populares</h2>
          <div className="categories-grid">
            {categories.map((category) => (
              <Link 
                to={`/productos?categoria=${category.id}`} 
                key={category.id}
                className="category-card"
              >
                <span className="category-icon">{category.icon || '📦'}</span>
                <h3>{category.nombre || category.name}</h3>
                <p>{category.productos_count || category.count || 0} productos</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Marcas Destacadas */}
      <section className="brands-section">
        <div className="container">
          <h2 className="section-title">Marcas que trabajamos</h2>
          <div className="brands-grid">
            {['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'BMW', 'Ducati', 'Harley-Davidson', 'KTM'].map((brand, index) => (
              <Link to={`/productos?brand=${brand}`} key={index} className="brand-card">
                <span className="brand-name">{brand}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <h2>¿Buscas un repuesto específico?</h2>
            <p>Suscríbete y recibe notificaciones de nuevos productos y ofertas exclusivas</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Tu correo electrónico"
                required
              />
              <button type="submit" className="btn-primary">
                Suscribirme <FiArrowRight />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;