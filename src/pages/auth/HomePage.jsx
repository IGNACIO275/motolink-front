import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem 0' }}>
        <h1>Bienvenido a MotoParts</h1>
        <p>Los mejores repuestos para tu moto</p>
        
        {isAuthenticated ? (
          <div>
            <p>Hola, {user?.name}</p>
            <Link to="/productos" className="btn btn-primary">
              Ver Productos
            </Link>
          </div>
        ) : (
          <div>
            <Link to="/login" className="btn btn-primary" style={{ marginRight: '1rem' }}>
              Iniciar Sesión
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Registrarse
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;