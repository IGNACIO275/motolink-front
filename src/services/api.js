import axios from 'axios';

// Configuración base de la API
const API_URL = 'http://127.0.0.1:8000/api';  // Cambia esto por tu URL real

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 segundos de timeout
});

// Interceptor para añadir el token a cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  (response) => {
    // Aquí puedes procesar la respuesta si es necesario
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ==================== SERVICIOS DE AUTENTICACIÓN ====================

export const authService = {
  register: async (userData) => {
    const response = await api.post('/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getProfile: async () => {
    const response = await api.get('/me');
    return response.data;
  },

  // Actualizar perfil
  updateProfile: async (profileData) => {
    const response = await api.put('/profile', profileData);
    if (response.data.user) {
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Cambiar contraseña
  changePassword: async (passwordData) => {
    const response = await api.put('/change-password', passwordData);
    return response.data;
  }
};

// ==================== SERVICIOS DE CATEGORÍAS ====================

export const categoriaService = {
  // Públicas
  getAll: async () => {
    const response = await api.get('/categorias');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/categorias/${id}`);
    return response.data;
  },

  // Protegidas (requieren token)
  create: async (categoriaData) => {
    const response = await api.post('/categorias', categoriaData);
    return response.data;
  },

  update: async (id, categoriaData) => {
    const response = await api.put(`/categorias/${id}`, categoriaData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/categorias/${id}`);
    return response.data;
  },
};

// ==================== SERVICIOS DE MOTOS ====================

export const motoService = {
  // Públicas
  getAll: async () => {
    const response = await api.get('/motos');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/motos/${id}`);
    return response.data;
  },

  getRepuestos: async (motoId) => {
    const response = await api.get(`/motos/${motoId}/repuestos`);
    return response.data;
  },

  // Protegidas (requieren token)
  create: async (motoData) => {
    // Si es FormData, no establecer Content-Type
    const config = motoData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const response = await api.post('/motos', motoData, config);
    return response.data;
  },

  update: async (id, motoData) => {
    const config = motoData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const response = await api.put(`/motos/${id}`, motoData, config);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/motos/${id}`);
    return response.data;
  },
};

// ==================== SERVICIOS DE REPUESTOS ====================

export const repuestoService = {
  // Públicas
  getAll: async (params = {}) => {
    const response = await api.get('/repuestos', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/repuestos/${id}`);
    return response.data;
  },

  getByMoto: async (motoId) => {
    const response = await api.get(`/repuestos/moto/${motoId}`);
    return response.data;
  },

  getCalificaciones: async (id) => {
    const response = await api.get(`/repuestos/${id}/calificaciones`);
    return response.data;
  },

  // Protegidas (requieren token)
  create: async (repuestoData) => {
    const config = repuestoData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const response = await api.post('/repuestos', repuestoData, config);
    return response.data;
  },

  update: async (id, repuestoData) => {
    const config = repuestoData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const response = await api.put(`/repuestos/${id}`, repuestoData, config);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/repuestos/${id}`);
    return response.data;
  },

  // Para vendedor
  getMisProductos: async () => {
    const response = await api.get('/vendedor/productos');
    return response.data;
  },

  // Para admin
  getPendientes: async () => {
    const response = await api.get('/admin/productos/pendientes');
    return response.data;
  },

  aprobarProducto: async (id) => {
    const response = await api.put(`/admin/productos/${id}/aprobar`);
    return response.data;
  },
};

// ==================== SERVICIOS DE COMPATIBILIDAD ====================

export const compatibilidadService = {
  // Públicas
  getAll: async () => {
    const response = await api.get('/compatibilidades');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/compatibilidades/${id}`);
    return response.data;
  },

  // Protegidas (requieren token)
  create: async (compatibilidadData) => {
    const response = await api.post('/compatibilidades', compatibilidadData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/compatibilidades/${id}`);
    return response.data;
  },
};

// ==================== SERVICIOS DE CARRITO ====================

export const carritoService = {
  // Todas requieren autenticación
  getCarrito: async () => {
    const response = await api.get('/carrito');
    return response.data;
  },

  addItem: async (itemData) => {
    const response = await api.post('/carrito', itemData);
    return response.data;
  },

  updateItem: async (id, cantidad) => {
    const response = await api.put(`/carrito/${id}`, { cantidad });
    return response.data;
  },

  removeItem: async (id) => {
    const response = await api.delete(`/carrito/${id}`);
    return response.data;
  },

  clearCarrito: async () => {
    try {
      const response = await api.get('/carrito');
      const items = response.data.data || [];
      for (const item of items) {
        await api.delete(`/carrito/${item.id}`);
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  },
};

// ==================== SERVICIOS DE PEDIDOS ====================

export const pedidoService = {
  // Todas requieren autenticación
  getMisPedidos: async () => {
    const response = await api.get('/pedidos');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
  },

  create: async (pedidoData) => {
    const response = await api.post('/pedidos', pedidoData);
    return response.data;
  },
};

// ==================== SERVICIOS DE CALIFICACIONES ====================

export const calificacionService = {
  // Públicas
  getByProducto: async (repuestoId, params = {}) => {
    const response = await api.get('/calificaciones', { 
      params: { repuesto_id: repuestoId, ...params } 
    });
    return response.data;
  },

  // Protegidas
  create: async (calificacionData) => {
    const response = await api.post('/calificaciones', calificacionData);
    return response.data;
  },

  update: async (id, calificacionData) => {
    const response = await api.put(`/calificaciones/${id}`, calificacionData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/calificaciones/${id}`);
    return response.data;
  },

  getMisCalificaciones: async () => {
    const response = await api.get('/mis-calificaciones');
    return response.data;
  },

  puedeCalificar: async (repuestoId) => {
    const response = await api.get(`/puede-calificar/${repuestoId}`);
    return response.data;
  },
};

// ==================== SERVICIOS DE DIRECCIONES ====================

export const direccionService = {
  // Todas requieren autenticación
  getAll: async () => {
    const response = await api.get('/direcciones');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/direcciones/${id}`);
    return response.data;
  },

  create: async (direccionData) => {
    const response = await api.post('/direcciones', direccionData);
    return response.data;
  },

  update: async (id, direccionData) => {
    const response = await api.put(`/direcciones/${id}`, direccionData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/direcciones/${id}`);
    return response.data;
  },

  setPrincipal: async (id) => {
    const response = await api.put(`/direcciones/${id}/principal`);
    return response.data;
  },

  getPrincipal: async () => {
    const response = await api.get('/direccion/principal');
    return response.data;
  },
};

// ==================== SERVICIOS DE ADMIN ====================

export const adminService = {
  // Usuarios
  getUsuarios: async () => {
    const response = await api.get('/admin/usuarios');
    return response.data;
  },

  updateUserRol: async (userId, rol) => {
    const response = await api.put(`/admin/usuarios/${userId}/rol`, { rol });
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/usuarios/${userId}`);
    return response.data;
  },

  // Productos pendientes
  getProductosPendientes: async () => {
    return repuestoService.getPendientes();
  },

  aprobarProducto: async (id) => {
    return repuestoService.aprobarProducto(id);
  },

  // Estadísticas
  getEstadisticas: async () => {
    const response = await api.get('/admin/estadisticas');
    return response.data;
  },
};

// ==================== SERVICIOS DE VENDEDOR ====================

export const vendedorService = {
  // Productos
  getMisProductos: async () => {
    return repuestoService.getMisProductos();
  },

  createProducto: async (productoData) => {
    return repuestoService.create(productoData);
  },

  updateProducto: async (id, productoData) => {
    return repuestoService.update(id, productoData);
  },

  deleteProducto: async (id) => {
    return repuestoService.delete(id);
  },

  // Ventas
  getMisVentas: async () => {
    const response = await api.get('/vendedor/ventas');
    return response.data;
  },
};

// ==================== SERVICIOS COMBINADOS ====================

export const productoService = {
  // Obtener todos los productos con filtros
  getAll: async (filters = {}) => {
    return repuestoService.getAll(filters);
  },

  // Obtener producto por ID con detalles
  getById: async (id) => {
    return repuestoService.getById(id);
  },

  // Obtener repuestos compatibles con una moto
  getCompatiblesConMoto: async (motoId) => {
    const response = await api.get(`/motos/${motoId}/repuestos`);
    return response.data;
  },

  // Obtener productos por categoría
  getByCategoria: async (categoriaId) => {
    return repuestoService.getAll({ categoria_id: categoriaId });
  },

  // Buscar productos
  search: async (query) => {
    return repuestoService.getAll({ search: query });
  },
};

// ==================== UTILIDADES ====================

export const handleApiError = (error) => {
  let message = 'Error en la petición';
  
  if (error.response) {
    // El servidor respondió con un código de error
    message = error.response.data?.message || message;
    
    if (error.response.data?.errors) {
      // Errores de validación
      const errors = Object.values(error.response.data.errors).flat();
      message = errors.join('\n');
    }
  } else if (error.request) {
    // La petición fue hecha pero no se recibió respuesta
    message = 'No se pudo conectar con el servidor. Verifica tu conexión.';
  } else {
    // Algo pasó al configurar la petición
    message = error.message || 'Error desconocido';
  }
  
  return message;
};

// Helper para verificar si el usuario tiene cierto rol
export const hasRole = (user, role) => {
  return user?.rol?.nombre === role;
};

// Helper para obtener el token
export const getToken = () => {
  return localStorage.getItem('token');
};

// Helper para verificar si el usuario está autenticado
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Exportar la instancia de api
export default api;