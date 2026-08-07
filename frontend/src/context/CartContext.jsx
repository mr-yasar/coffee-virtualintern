import React, { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('aroma_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('aroma_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (coffee) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.coffee_id === coffee._id);
      if (existing) {
        return prev.map((item) =>
          item.coffee_id === coffee._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { coffee_id: coffee._id, name: coffee.name, price: coffee.price, quantity: 1 }];
    });
  };

  const removeFromCart = (coffeeId) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.coffee_id === coffeeId);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter((item) => item.coffee_id !== coffeeId);
      }
      return prev.map((item) =>
        item.coffee_id === coffeeId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
