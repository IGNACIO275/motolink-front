import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiUser, FiMail, FiLock, FiPhone, FiMapPin, 
  FiChevronRight, FiChevronLeft, FiAlertCircle 
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    telefono: '',
    direccion: '',
    rol: 'usuario' // 👈 Valor por defecto: 'usuario' para cliente
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (registerError) {
      setRegisterError('');
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = 'El nombre es requerido';
    } else if (formData.name.length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }
    if (!formData.email) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    return newErrors;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(formData.password)) {
      newErrors.password = 'Debe incluir mayúscula, minúscula y número';
    }
    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Las contraseñas no coinciden';
    }
    return newErrors;
  };

  const handleNextStep = () => {
    const stepErrors = validateStep1();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setStep(2);
    setErrors({});
  };

  const handlePrevStep = () => {
    setStep(1);
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!termsAccepted) {
      toast.error('Debes aceptar los términos y condiciones');
      return;
    }

    const stepErrors = validateStep2();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setLoading(true);
    setRegisterError('');
    
    try {
      const datosEnviar = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        rol: formData.rol // 'usuario', 'comerciante' o 'admin'
      };

      if (formData.telefono) {
        datosEnviar.telefono = formData.telefono;
      }
      
      if (formData.direccion) {
        datosEnviar.direccion = formData.direccion;
      }

      console.log('📤 Enviando registro:', datosEnviar);

      const result = await register(datosEnviar);
      
      if (result.success) {
        toast.success('¡Registro exitoso!');
        
        const userRole = formData.rol;
        
        if (userRole === 'admin') {
          navigate('/admin/dashboard');
        } else if (userRole === 'comerciante') {
          navigate('/vendedor/dashboard');
        } else {
          navigate('/productos');
        }
      } else {
        setRegisterError(result.error || 'Error al registrarse');
        
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (error) {
      console.error('Error en registro:', error);
      setRegisterError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return 0;
    
    let strength = 0;
    if (password.length >= 6) strength += 20;
    if (password.match(/[a-z]/)) strength += 20;
    if (password.match(/[A-Z]/)) strength += 20;
    if (password.match(/[0-9]/)) strength += 20;
    if (password.match(/[^a-zA-Z0-9]/)) strength += 20;
    
    return strength;
  };

  const strength = getPasswordStrength();

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Crear cuenta</h2>
            <p>Regístrate para comenzar</p>
          </div>

          <div className="progress-bar">
            <div className={`progress-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
              <span className="step-number">{step > 1 ? '✓' : '1'}</span>
              <span className="step-label">Datos personales</span>
            </div>
            <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-number">2</span>
              <span className="step-label">Seguridad</span>
            </div>
          </div>

          {registerError && (
            <div className="auth-error">
              <FiAlertCircle />
              <span>{registerError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {step === 1 && (
              <>
                {/* Selector de Rol */}
                <div className="role-selector">
                  <h3>¿Cómo quieres registrarte?</h3>
                  <div className="role-buttons">
                    <button
                      type="button"
                      className={`role-btn ${formData.rol === 'usuario' ? 'active' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, rol: 'usuario' }))}
                      disabled={loading}
                    >
                      <span className="role-icon">👤</span>
                      <span className="role-name">Cliente</span>
                      <span className="role-desc">Para comprar productos</span>
                    </button>
                    
                    <button
                      type="button"
                      className={`role-btn ${formData.rol === 'comerciante' ? 'active' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, rol: 'comerciante' }))}
                      disabled={loading}
                    >
                      <span className="role-icon">🛒</span>
                      <span className="role-name">Vendedor</span>
                      <span className="role-desc">Para vender productos</span>
                    </button>
                    
                    <button
                      type="button"
                      className={`role-btn ${formData.rol === 'admin' ? 'active' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, rol: 'admin' }))}
                      disabled={loading}
                    >
                      <span className="role-icon">⚡</span>
                      <span className="role-name">Admin</span>
                      <span className="role-desc">Gestión del sistema</span>
                    </button>
                  </div>
                  <p className="role-note">
                    ⚠️ En producción, los roles admin y vendedor requieren aprobación
                  </p>
                </div>

                <div className="form-group">
                  <label htmlFor="name">
                    <FiUser /> Nombre completo
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Juan Pérez"
                    className={errors.name ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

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
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="telefono">
                    <FiPhone /> Teléfono <span className="optional">(opcional)</span>
                  </label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="+54 9 11 1234-5678"
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="direccion">
                    <FiMapPin /> Dirección <span className="optional">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    id="direccion"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    placeholder="Calle, número, ciudad"
                    disabled={loading}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="auth-button next-btn"
                  disabled={loading}
                >
                  Continuar <FiChevronRight />
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="form-group">
                  <label htmlFor="password">
                    <FiLock /> Contraseña
                  </label>
                  <div className="password-input">
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className={errors.password ? 'error' : ''}
                      disabled={loading}
                    />
                  </div>
                  
                  {formData.password && (
                    <div className="password-strength">
                      <div className="strength-bar">
                        <div 
                          className="strength-fill" 
                          style={{ width: `${strength}%` }}
                        ></div>
                      </div>
                      <span className="strength-text">
                        {strength <= 20 && 'Muy débil'}
                        {strength > 20 && strength <= 40 && 'Débil'}
                        {strength > 40 && strength <= 60 && 'Regular'}
                        {strength > 60 && strength <= 80 && 'Buena'}
                        {strength > 80 && 'Fuerte'}
                      </span>
                    </div>
                  )}
                  
                  {errors.password && (
                    <span className="error-message">{errors.password}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="password_confirmation">
                    <FiLock /> Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    id="password_confirmation"
                    name="password_confirmation"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={errors.password_confirmation ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.password_confirmation && (
                    <span className="error-message">{errors.password_confirmation}</span>
                  )}
                </div>

                <div className="password-requirements">
                  <h4>La contraseña debe tener:</h4>
                  <ul>
                    <li className={formData.password.length >= 6 ? 'valid' : ''}>
                      ✓ Mínimo 6 caracteres
                    </li>
                    <li className={/[a-z]/.test(formData.password) ? 'valid' : ''}>
                      ✓ Al menos una minúscula
                    </li>
                    <li className={/[A-Z]/.test(formData.password) ? 'valid' : ''}>
                      ✓ Al menos una mayúscula
                    </li>
                    <li className={/[0-9]/.test(formData.password) ? 'valid' : ''}>
                      ✓ Al menos un número
                    </li>
                  </ul>
                </div>

                <div className="terms-group">
                  <label className="terms-label">
                    <input 
                      type="checkbox" 
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      disabled={loading}
                      required
                    />
                    <span>
                      Acepto los <Link to="/terminos">Términos y Condiciones</Link> y la 
                      <Link to="/privacidad"> Política de Privacidad</Link>
                    </span>
                  </label>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="auth-button prev-btn"
                    disabled={loading}
                  >
                    <FiChevronLeft /> Atrás
                  </button>
                  <button
                    type="submit"
                    className="auth-button"
                    disabled={loading || !termsAccepted}
                  >
                    {loading ? (
                      <>
                        <span className="loading-spinner"></span>
                        Registrando...
                      </>
                    ) : (
                      'Registrarse'
                    )}
                  </button>
                </div>
              </>
            )}
          </form>

          <div className="auth-footer">
            <p>¿Ya tienes una cuenta?</p>
            <Link to="/login" className={`login-link ${loading ? 'disabled' : ''}`}>
              Inicia sesión aquí
            </Link>
          </div>
        </div>

        <div className="auth-banner">
          <div className="banner-content">
            <h2>Únete a MotoParts</h2>
            <p>Beneficios de ser miembro:</p>
            <ul className="banner-features">
              <li>✓ Descuentos exclusivos para miembros</li>
              <li>✓ Historial de compras detallado</li>
              <li>✓ Lista de deseos personalizada</li>
              <li>✓ Notificaciones de ofertas</li>
              <li>✓ Soporte prioritario 24/7</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;