import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [busyProductId, setBusyProductId] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchCartAndWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], itemCount: 0, subtotal: 0 });
      setWishlist([]);
      return;
    }
    try {
      const [cartRes, wishRes] = await Promise.all([
        axiosClient.get('/cart'),
        axiosClient.get('/wishlist'),
      ]);
      setCart(cartRes.data.cart);
      setWishlist(wishRes.data.wishlist || []);
    } catch {
      // Handled gracefully
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCartAndWishlist();
  }, [fetchCartAndWishlist]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart.', 'info');
      return false;
    }
    setBusyProductId(productId);
    try {
      const { data } = await axiosClient.post('/cart', { productId, quantity });
      setCart(data.cart);
      showToast('Added to shopping cart!');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setBusyProductId(null);
    }
  };

  const updateCartQty = async (productId, quantity) => {
    try {
      const { data } = await axiosClient.put(`/cart/${productId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await axiosClient.delete(`/cart/${productId}`);
      setCart(data.cart);
      showToast('Item removed from cart.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await axiosClient.delete('/cart');
      setCart(data.cart);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      return;
    }
    try {
      const { data } = await axiosClient.post(`/wishlist/${productId}`);
      setWishlist(data.wishlist || []);
      showToast(data.added ? 'Saved to wishlist!' : 'Removed from wishlist.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const wishlistIds = new Set(wishlist.map((p) => p._id));

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        wishlistIds,
        toasts,
        busyProductId,
        showToast,
        dismissToast,
        fetchCartAndWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
