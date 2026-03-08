import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMenu, FiX, FiShoppingCart, FiUser, FiLogOut, FiHome, FiGrid, FiPackage, FiTruck } from 'react-icons/fi';
import './Common.css';

const Navbar = () => {
  const { user, logout, isAuthenticated, esAdmin, esVendedor, esCliente } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-text">MotoParts</span>
          <span className="logo-badge">PRO</span>
        </Link>

        <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <div className="nav-links">
            <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
              <FiHome /> Inicio
            </Link>
            <Link to="/productos" className="nav-link" onClick={() => setIsOpen(false)}>
              <FiGrid /> Productos
            </Link>
            
            {esCliente && (
              <>
                <Link to="/carrito" className="nav-link" onClick={() => setIsOpen(false)}>
                  <FiShoppingCart /> Carrito
                  <span className="cart-badge">3</span>
                </Link>
                <Link to="/pedidos" className="nav-link" onClick={() => setIsOpen(false)}>
                  <FiPackage /> Mis Pedidos
                </Link>
              </>
            )}
            
            {esVendedor && (
              <>
                <Link to="/vendedor/dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                <Link to="/vendedor/mis-productos" className="nav-link" onClick={() => setIsOpen(false)}>
                  Mis Productos
                </Link>
              </>
            )}
            
            {esAdmin && (
              <>
                <Link to="/admin/dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                <Link to="/admin/usuarios" className="nav-link" onClick={() => setIsOpen(false)}>
                  Usuarios
                </Link>
                <Link to="/admin/productos-pendientes" className="nav-link" onClick={() => setIsOpen(false)}>
                  Pendientes
                </Link>
              </>
            )}
          </div>

          <div className="nav-actions">
            {isAuthenticated ? (
              <div className="user-menu">
                <button className="user-btn" onClick={() => setIsOpen(!isOpen)}>
                  <div className="user-avatar">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} />
                    ) : (
                      <FiUser />
                    )}
                  </div>
                  <span className="user-name">{user?.name}</span>
                </button>
                {isOpen && (
                  <div className="dropdown-menu">
                    <Link to="/perfil" className="dropdown-item">
                      <FiUser /> Mi Perfil
                    </Link>
                    {esCliente && (
                      <>
                        <Link to="/pedidos" className="dropdown-item">
                          <FiPackage /> Mis Pedidos
                        </Link>
                        <Link to="/wishlist" className="dropdown-item">
                          <FiTruck /> Favoritos
                        </Link>
                      </>
                    )}
                    <button onClick={handleLogout} className="dropdown-item logout">
                      <FiLogOut /> Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn-login">Iniciar Sesión</Link>
                <Link to="/register" className="btn-register">Registrarse</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;