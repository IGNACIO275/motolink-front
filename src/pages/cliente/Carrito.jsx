import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiShoppingBag, FiChevronLeft, FiChevronRight, FiTruck, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { carritoService, pedidoService } from '../../services/api';
import './Cliente.css';

const Carrito = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [cupon, setCupon] = useState('');
  const [descuento, setDescuento] = useState(0);
  const [cuponAplicado, setCuponAplicado] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    cargarCarrito();
  }, [isAuthenticated]);

  const cargarCarrito = async () => {
    try {
      setLoading(true);
      const response = await carritoService.getCarrito();
      setCartItems(response.data);
      setSelectedItems(response.data.map(item => item.id));
    } catch (error) {
      console.error('Error cargando carrito:', error);
    } finally {
      setLoading(false);
    }
  };

  const actualizarCantidad = async (itemId, nuevaCantidad) => {
    if (nuevaCantidad < 1) return;
    
    setUpdating(true);
    try {
      await carritoService.updateItem(itemId, nuevaCantidad);
      await cargarCarrito();
    } catch (error) {
      console.error('Error actualizando cantidad:', error);
    } finally {
      setUpdating(false);
    }
  };

  const eliminarItem = async (itemId) => {
    if (!window.confirm('¿Eliminar este producto del carrito?')) return;
    
    setUpdating(true);
    try {
      await carritoService.removeItem(itemId);
      await cargarCarrito();
    } catch (error) {
      console.error('Error eliminando item:', error);
    } finally {
      setUpdating(false);
    }
  };

  const toggleSeleccion = (itemId) => {
    setSelectedItems(prev => 
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleSeleccionTodos = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cartItems.map(item => item.id));
    }
  };

  const aplicarCupon = () => {
    if (cupon === 'MOTO10') {
      setDescuento(0.1);
      setCuponAplicado(true);
    } else if (cupon === 'MOTO20') {
      setDescuento(0.2);
      setCuponAplicado(true);
    } else {
      alert('Cupón inválido');
    }
  };

  const calcularSubtotal = () => {
    return cartItems
      .filter(item => selectedItems.includes(item.id))
      .reduce((total, item) => total + (item.repuesto.price * item.cantidad), 0);
  };

  const calcularEnvio = () => {
    const subtotal = calcularSubtotal();
    return subtotal > 100 ? 0 : 10;
  };

  const calcularTotal = () => {
    const subtotal = calcularSubtotal();
    const envio = calcularEnvio();
    const descuentoMonto = subtotal * descuento;
    return subtotal - descuentoMonto + envio;
  };

  const procederPago = async () => {
    if (selectedItems.length === 0) {
      alert('Selecciona al menos un producto');
      return;
    }

    try {
      // Crear pedido
      const pedidoData = {
        items: cartItems
          .filter(item => selectedItems.includes(item.id))
          .map(item => ({
            repuesto_id: item.repuesto.id,
            cantidad: item.cantidad,
            precio_unitario: item.repuesto.price
          })),
        total: calcularTotal(),
        subtotal: calcularSubtotal(),
        envio: calcularEnvio(),
        descuento: calcularSubtotal() * descuento
      };

      await pedidoService.create(pedidoData);
      
      // Eliminar items del carrito
      for (const itemId of selectedItems) {
        await carritoService.removeItem(itemId);
      }
      
      navigate('/pedidos', { 
        state: { message: '¡Pedido realizado con éxito!' } 
      });
    } catch (error) {
      console.error('Error al procesar pedido:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="carrito-vacio">
        <FiShoppingBag className="empty-icon" />
        <h2>Tu carrito está vacío</h2>
        <p>Explora nuestro catálogo y encuentra los repuestos que necesitas</p>
        <Link to="/productos" className="btn-primary">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="carrito-page">
      <div className="container">
        <h1 className="page-title">Carrito de Compras</h1>

        <div className="carrito-grid">
          {/* Lista de productos */}
          <div className="carrito-items">
            <div className="carrito-header">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedItems.length === cartItems.length}
                  onChange={toggleSeleccionTodos}
                />
                Seleccionar todos ({cartItems.length} productos)
              </label>
            </div>

            {cartItems.map(item => (
              <div key={item.id} className="carrito-item">
                <div className="item-select">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSeleccion(item.id)}
                  />
                </div>

                <div className="item-imagen">
                  <img 
                    src={item.repuesto.imagen || '/img/placeholder.jpg'} 
                    alt={item.repuesto.name}
                  />
                </div>

                <div className="item-detalle">
                  <h3>{item.repuesto.name}</h3>
                  <p className="item-marca">Marca: {item.repuesto.brand || 'Genérica'}</p>
                  
                  <div className="item-precio">
                    <span className="precio-unitario">${item.repuesto.price} c/u</span>
                    <span className="precio-total">
                      Total: ${(item.repuesto.price * item.cantidad).toFixed(2)}
                    </span>
                  </div>

                  <div className="item-acciones">
                    <div className="cantidad-control">
                      <button 
                        onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                        disabled={item.cantidad <= 1 || updating}
                      >
                        -
                      </button>
                      <span>{item.cantidad}</span>
                      <button 
                        onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                        disabled={item.cantidad >= item.repuesto.stock || updating}
                      >
                        +
                      </button>
                    </div>

                    <button 
                      className="btn-eliminar"
                      onClick={() => eliminarItem(item.id)}
                      disabled={updating}
                    >
                      <FiTrash2 /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen de compra */}
          <div className="carrito-resumen">
            <h3>Resumen de compra</h3>

            <div className="resumen-item">
              <span>Subtotal ({selectedItems.length} productos)</span>
              <span>${calcularSubtotal().toFixed(2)}</span>
            </div>

            <div className="resumen-item">
              <span>Envío</span>
              <span>
                {calcularEnvio() === 0 ? (
                  <span className="gratis">GRATIS</span>
                ) : (
                  `$${calcularEnvio().toFixed(2)}`
                )}
              </span>
            </div>

            {descuento > 0 && (
              <div className="resumen-item descuento">
                <span>Descuento ({descuento * 100}%)</span>
                <span>-${(calcularSubtotal() * descuento).toFixed(2)}</span>
              </div>
            )}

            <div className="cupon-section">
              <input
                type="text"
                placeholder="Cupón de descuento"
                value={cupon}
                onChange={(e) => setCupon(e.target.value.toUpperCase())}
                disabled={cuponAplicado}
              />
              <button 
                onClick={aplicarCupon}
                disabled={cuponAplicado || !cupon}
              >
                Aplicar
              </button>
            </div>

            <div className="resumen-total">
              <span>Total</span>
              <span>${calcularTotal().toFixed(2)}</span>
            </div>

            <div className="beneficios-carrito">
              <div className="beneficio">
                <FiTruck />
                <span>Envío gratis en compras +$100</span>
              </div>
              <div className="beneficio">
                <FiShield />
                <span>Compra protegida</span>
              </div>
            </div>

            <button 
              className="btn-pagar"
              onClick={procederPago}
              disabled={selectedItems.length === 0 || updating}
            >
              Proceder al pago
            </button>

            <Link to="/productos" className="seguir-comprando">
              <FiChevronLeft /> Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Carrito;