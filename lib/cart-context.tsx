'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  selectedOptions: Array<{
    optionId: string;
    optionName: string;
    value: string;
    priceModifier: number;
  }>;
  notes?: string;
  total: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, selectedOptionsKey: string) => void;
  updateQuantity: (productId: string, selectedOptionsKey: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('tagil-cart');
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse cart from localStorage', e);
      }
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('tagil-cart', JSON.stringify(items));
    }
  }, [items, isHydrated]);

  const getSelectedOptionsKey = (selectedOptions: CartItem['selectedOptions']) => {
    return selectedOptions
      .map((opt) => `${opt.optionId}:${opt.value}`)
      .sort()
      .join('|');
  };

  const addItem = (item: CartItem) => {
    const optionsKey = getSelectedOptionsKey(item.selectedOptions);

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (i) =>
          i.productId === item.productId &&
          getSelectedOptionsKey(i.selectedOptions) === optionsKey
      );

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const existing = updated[existingIndex];
        existing.quantity += item.quantity;
        const optionsTotal = existing.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0);
        existing.total = (existing.unitPrice + optionsTotal) * existing.quantity;
        return updated;
      }

      return [...prevItems, item];
    });
  };

  const removeItem = (productId: string, selectedOptionsKey: string) => {
    setItems((prevItems) =>
      prevItems.filter(
        (item) =>
          !(
            item.productId === productId &&
            getSelectedOptionsKey(item.selectedOptions) === selectedOptionsKey
          )
      )
    );
  };

  const updateQuantity = (
    productId: string,
    selectedOptionsKey: string,
    quantity: number
  ) => {
    if (quantity < 1) return;

    setItems((prevItems) =>
      prevItems.map((item) => {
        if (
          item.productId === productId &&
          getSelectedOptionsKey(item.selectedOptions) === selectedOptionsKey
        ) {
          const optionsTotal = item.selectedOptions.reduce(
            (sum, opt) => sum + opt.priceModifier,
            0
          );
          return {
            ...item,
            quantity,
            total: (item.unitPrice + optionsTotal) * quantity,
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getCartTotal = () => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  const getCartCount = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
