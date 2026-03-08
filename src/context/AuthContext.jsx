import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const userData = authService.getCurrentUser();
      if (userData) {
        try {
          const profile = await authService.getProfile();
          setUser(profile.user || profile);
        } catch (error) {
          console.error('Error cargando perfil:', error);
          authService.logout();
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

 const login = async (credentials) => {
  try {
    setLoading(true);
    console.log('📤 Enviando login:', credentials);
    
    const response = await authService.login(credentials);
    console.log('📥 Respuesta login:', response);
    
    // Dependiendo de cómo venga la respuesta
    const userData = response.user || response;
    setUser(userData);
    
    toast.success('¡Bienvenido!');
    
    // Extraer el rol correctamente
    const rol = userData.rol || 'usuario';
    console.log('Rol del usuario:', rol);
    
    return { 
      success: true, 
      user: userData,
      rol: rol 
    };
    
  } catch (error) {
    console.error('❌ Error login:', error);
    const message = error.response?.data?.message || 'Error al iniciar sesión';
    toast.error(message);
    return { success: false, error: message };
  } finally {
    setLoading(false);
  }
};

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authService.register(userData);
      const userData_ = response.user || response;
      setUser(userData_);
      
      toast.success('¡Registro exitoso!');
      
      const rol = userData_.rol?.nombre || userData_.rol;
      return { success: true, user: userData_, rol };
      
    } catch (error) {
      console.error('Error register:', error);
      const message = error.response?.data?.message || 'Error al registrarse';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    toast.success('Sesión cerrada');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    rol: user?.rol?.nombre || user?.rol || null,
    esAdmin: (user?.rol?.nombre || user?.rol) === 'admin',
    esVendedor: (user?.rol?.nombre || user?.rol) === 'vendedor',
    esCliente: (user?.rol?.nombre || user?.rol) === 'cliente'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};