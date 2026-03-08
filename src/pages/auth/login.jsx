import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiLogIn, FiEye, FiEyeOff, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar error del campo cuando el usuario escribe
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Limpiar error general
    if (loginError) {
      setLoginError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    return newErrors;
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  
  const newErrors = validateForm();
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return;
  }

  setLoading(true);
  const result = await login(formData);
  setLoading(false);
  
  if (result.success) {
    console.log('Rol recibido:', result.rol); // 👈 VER LOG
    
    // Redirigir según el rol
    if (result.rol === 'admin') {
      navigate('/admin/dashboard');
    } else if (result.rol === 'vendedor') {
      navigate('/vendedor/dashboard');
    } else {
      navigate('/productos');
    }
  }
};
  // Función para cargar credenciales de demo
  const loadDemoCredentials = (role) => {
    const credentials = {
      admin: { email: 'admin@motoparts.com', password: '123456' },
      vendedor: { email: 'vendedor@motoparts.com', password: '123456' },
      cliente: { email: 'cliente@motoparts.com', password: '123456' }
    };
    
    setFormData(credentials[role]);
    setErrors({});
    setLoginError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Bienvenido de nuevo</h2>
            <p>Inicia sesión para continuar</p>
          </div>

          {/* Mensaje de error general */}
          {loginError && (
            <div className="auth-error">
              <FiAlertCircle />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">
                <FiMail /> Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                className={errors.email ? 'error' : ''}
                disabled={loading}
                autoComplete="email"
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <FiLock /> Contraseña
              </label>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={errors.password ? 'error' : ''}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" disabled={loading} /> Recordarme
              </label>
              <Link to="/forgot-password" className={`forgot-link ${loading ? 'disabled' : ''}`}>
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button 
              type="submit" 
              className="auth-button" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <FiLogIn /> Iniciar Sesión
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>¿No tienes una cuenta?</p>
            <Link to="/register" className={`register-link ${loading ? 'disabled' : ''}`}>
              Regístrate aquí
            </Link>
          </div>

          {/* Demo credentials - solo para desarrollo */}
          <div className="auth-demo">
            <p className="demo-title">⚠️ Credenciales de prueba:</p>
            <div className="demo-buttons">
              <button 
                className="demo-btn admin"
                onClick={() => loadDemoCredentials('admin')}
                disabled={loading}
              >
                👑 Admin
              </button>
              <button 
                className="demo-btn vendedor"
                onClick={() => loadDemoCredentials('vendedor')}
                disabled={loading}
              >
                🛒 Vendedor
              </button>
              <button 
                className="demo-btn cliente"
                onClick={() => loadDemoCredentials('cliente')}
                disabled={loading}
              >
                👤 Cliente
              </button>
            </div>
            <p className="demo-note">
              * Estas credenciales son solo para pruebas. En producción no estarán disponibles.
            </p>
          </div>
        </div>

        <div className="auth-banner">
          <div className="banner-content">
            <h2>MotoParts</h2>
            <p>Los mejores repuestos para tu moto</p>
            <ul className="banner-features">
              <li>✓ Amplio catálogo de repuestos</li>
              <li>✓ Envíos a todo el país</li>
              <li>✓ Mejores precios del mercado</li>
              <li>✓ Atención personalizada 24/7</li>
              <li>✓ Productos originales garantizados</li>
            </ul>
            
            {/* Roles info */}
            <div className="banner-roles">
              <h3>Accede como:</h3>
              <div className="role-info">
                <span className="role-tag admin">Admin</span>
                <span className="role-tag vendedor">Vendedor</span>
                <span className="role-tag cliente">Cliente</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;