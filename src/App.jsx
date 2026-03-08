import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Loading from './components/common/Loading';
import './App.css';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Cliente Pages
import Home from './pages/cliente/Home';
import Productos from './pages/cliente/Productos';
import ProductoDetalle from './pages/cliente/ProductoDetalle';
import Carrito from './pages/cliente/Carrito';
import Perfil from './pages/cliente/Perfil';
import Pedidos from './pages/cliente/Pedidos';

// Vendedor Pages
import VendedorDashboard from './pages/vendedor/Dashboard';
import MisProductos from './pages/vendedor/MisProductos';
import PublicarProducto from './pages/vendedor/PublicarProducto';
import EditarProducto from './pages/vendedor/EditarProducto';
import MisVentas from './pages/vendedor/MisVentas';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsuarios from './pages/admin/Usuarios';
import ProductosPendientes from './pages/admin/ProductosPendientes';
import AdminCategorias from './pages/admin/Categorias';
import AdminMotos from './pages/admin/Motos';

// Componente para redirigir según el rol
const DashboardRouter = () => {
  const { rol, isAuthenticated, loading } = useAuth();
  
  console.log('DashboardRouter - Rol:', rol);
  console.log('DashboardRouter - isAuthenticated:', isAuthenticated);
  
  if (loading) {
    return <Loading />;
  }
  
  // Si no está autenticado, mostrar el home público
  if (!isAuthenticated) {
    return <Home />;
  }
  
  // Redirigir según el rol
  if (rol === 'admin') {
    return <Navigate to="/admin/dashboard" />;
  }
  
  if (rol === 'comerciante') {
    return <Navigate to="/vendedor/dashboard" />;
  }
  
  // Para clientes (usuario), mostrar el home
  if (rol === 'usuario') {
    return <Home />;
  }
  
  return <Home />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* ========== RUTAS PÚBLICAS ========== */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/productos" element={<Productos />} />
              <Route path="/productos/:id" element={<ProductoDetalle />} />
              
              {/* ========== RUTA RAÍZ ========== */}
              <Route path="/" element={<DashboardRouter />} />
              
              {/* ========== RUTAS DE CLIENTE (usuario) ========== */}
              <Route path="/carrito" element={
                <ProtectedRoute allowedRoles={['usuario', 'admin', 'comerciante']}>
                  <Carrito />
                </ProtectedRoute>
              } />
              <Route path="/pedidos" element={
                <ProtectedRoute allowedRoles={['usuario']}>
                  <Pedidos />
                </ProtectedRoute>
              } />
              <Route path="/perfil" element={
                <ProtectedRoute allowedRoles={['usuario', 'admin', 'comerciante']}>
                  <Perfil />
                </ProtectedRoute>
              } />
              
              {/* ========== RUTAS DE VENDEDOR (comerciante) ========== */}
              <Route path="/vendedor/dashboard" element={
                <ProtectedRoute allowedRoles={['comerciante', 'admin']}>
                  <VendedorDashboard />
                </ProtectedRoute>
              } />
              <Route path="/vendedor/mis-productos" element={
                <ProtectedRoute allowedRoles={['comerciante', 'admin']}>
                  <MisProductos />
                </ProtectedRoute>
              } />
              <Route path="/vendedor/publicar" element={
                <ProtectedRoute allowedRoles={['comerciante', 'admin']}>
                  <PublicarProducto />
                </ProtectedRoute>
              } />
              <Route path="/vendedor/editar/:id" element={
                <ProtectedRoute allowedRoles={['comerciante', 'admin']}>
                  <EditarProducto />
                </ProtectedRoute>
              } />
              <Route path="/vendedor/mis-ventas" element={
                <ProtectedRoute allowedRoles={['comerciante', 'admin']}>
                  <MisVentas />
                </ProtectedRoute>
              } />
              
              {/* ========== RUTAS DE ADMIN ========== */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/usuarios" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsuarios />
                </ProtectedRoute>
              } />
              <Route path="/admin/productos-pendientes" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ProductosPendientes />
                </ProtectedRoute>
              } />
              <Route path="/admin/categorias" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCategorias />
                </ProtectedRoute>
              } />
              <Route path="/admin/motos" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminMotos />
                </ProtectedRoute>
              } />
              
              {/* ========== RUTA 404 ========== */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;