import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNotification } from './NotificationContext';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [cart, setCart] = useState([]);
    const [stockIssues, setStockIssues] = useState([]); // [{product_id, name, requested, available, out_of_stock}]
    const { showNotification } = useNotification();

    // Load user-specific cart from localStorage when user changes
    useEffect(() => {
        if (user) {
            const savedCart = localStorage.getItem(`cart_${user.id}`);
            if (savedCart) {
                setCart(JSON.parse(savedCart));
            } else {
                setCart([]);
            }
        } else {
            // Optional: Clear cart or load a guest cart if user logs out
            setCart([]);
        }
    }, [user]);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (user) {
            localStorage.setItem(`cart_${user.id}`, JSON.stringify(cart));
        }
    }, [cart, user]);

    /**
     * Validate cart against real-time backend stock.
     * Returns the issues array (empty = all good).
     * Also auto-clamps quantities that exceed current stock.
     */
    const validateCart = useCallback(async (currentCart) => {
        const items = currentCart || cart;
        if (items.length === 0) {
            setStockIssues([]);
            return [];
        }
        try {
            const res = await fetch('/api/cart/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
                })
            });
            const data = await res.json();
            setStockIssues(data.issues || []);

            // Auto-clamp or remove items that exceed real-time stock
            if (data.issues && data.issues.length > 0) {
                setCart(prev => {
                    let changed = false;
                    const updated = prev.map(item => {
                        const issue = data.issues.find(i => i.product_id === item.product_id);
                        if (issue) {
                            if (issue.out_of_stock || issue.available === 0) {
                                changed = true;
                                // Mark as out-of-stock so UI can show it; don't auto-remove
                                return { ...item, stock: 0 };
                            } else if (issue.available < item.quantity) {
                                changed = true;
                                return { ...item, stock: issue.available };
                            }
                        }
                        return item;
                    });
                    return changed ? updated : prev;
                });
            }

            return data.issues || [];
        } catch (err) {
            console.error('Cart validation failed:', err);
            return [];
        }
    }, [cart]);

    const addToCart = (product, quantity = 1) => {
        if (!user) {
            showNotification('Please login to add items to cart', 'error');
            return;
        }

        setCart(prev => {
            const existing = prev.find(item => item.product_id === product.id);
            const currentQuantity = existing ? existing.quantity : 0;
            const newTotalQuantity = currentQuantity + quantity;

            if (newTotalQuantity > product.stock) {
                showNotification(`Cannot add more ${product.name}. Only ${product.stock} available.`, 'error');
                return prev;
            }

            if (existing) {
                showNotification(`Updated ${product.name} quantity!`);
                return prev.map(item =>
                    item.product_id === product.id
                        ? { ...item, quantity: newTotalQuantity }
                        : item
                );
            }

            showNotification(`Added ${product.name} to cart!`);
            return [...prev, {
                product_id: product.id,
                quantity: quantity,
                price: product.price,
                name: product.name,
                stock: product.stock,
                image_url: product.image_url
            }];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart(prev => prev.map(item => {
            if (item.product_id === productId) {
                const newQty = item.quantity + delta;
                if (newQty > 0 && newQty <= item.stock) {
                    return { ...item, quantity: newQty };
                }
            }
            return item;
        }));
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.product_id !== productId));
        setStockIssues(prev => prev.filter(i => i.product_id !== productId));
    };

    const clearCart = () => {
        setCart([]);
        setStockIssues([]);
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, validateCart, stockIssues }}>
            {children}
        </CartContext.Provider>
    );
};
