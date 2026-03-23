import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import {
    X, ShoppingBag, Plus, Minus, Trash2,
    ArrowRight, ShoppingCart, AlertTriangle
} from 'lucide-react';

function CartModal({ onClose }) {
    const { cart, removeFromCart, updateQuantity, validateCart, stockIssues } = useContext(CartContext);
    const [isClosing, setIsClosing] = useState(false);
    const [validating, setValidating] = useState(false);

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(onClose, 300);
    };

    // Validate stock against backend when cart opens
    useEffect(() => {
        if (cart.length > 0) {
            setValidating(true);
            validateCart().finally(() => setValidating(false));
        }
    }, []);

    // Close on escape key
    useEffect(() => {
        const handleEsc = (e) => { e.key === 'Escape' && handleClose(); };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, []);

    const hasStockIssues = stockIssues.length > 0;

    const getIssue = (productId) => stockIssues.find(i => i.product_id === productId);

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
                zIndex: 9999,
                display: 'flex',
                justifyContent: 'flex-end',
                opacity: isClosing ? 0 : 1,
                transition: 'opacity 0.3s ease'
            }}
            onClick={handleClose}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '450px',
                    height: '100%',
                    background: '#fff',
                    boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    transform: isClosing ? 'translateX(100%)' : 'translateX(0)',
                    transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    padding: '1.5rem 2rem',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#fff',
                    zIndex: 10
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShoppingBag size={20} color="var(--accent)" />
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1a1a2e' }}>
                            Your Bag
                            <span style={{ fontSize: '0.9rem', color: '#6c757d', fontWeight: '400', marginLeft: '8px' }}>
                                ({itemCount} item{itemCount !== 1 ? 's' : ''})
                            </span>
                        </h3>
                    </div>
                    <button
                        onClick={handleClose}
                        style={{
                            background: '#f8f9fa',
                            border: 'none',
                            borderRadius: '50%',
                            width: '36px',
                            height: '36px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#1a1a2e',
                            transition: 'background 0.2s'
                        }}
                        onMouseEnter={e => e.target.style.background = '#e9ecef'}
                        onMouseLeave={e => e.target.style.background = '#f8f9fa'}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Stock Issues Banner */}
                {hasStockIssues && !validating && (
                    <div style={{
                        margin: '0.75rem 1.5rem 0',
                        padding: '12px 16px',
                        background: '#fff5f5',
                        border: '1px solid #fed7d7',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        fontSize: '0.85rem',
                        color: '#c53030'
                    }}>
                        <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                            <strong>Some items in your bag are no longer available.</strong>
                            <br />
                            Please remove sold-out items before proceeding to checkout.
                        </div>
                    </div>
                )}

                {validating && (
                    <div style={{ padding: '8px 2rem', fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
                        Checking stock availability…
                    </div>
                )}

                {/* Cart Items */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '0 2rem' }}>
                    {cart.length === 0 ? (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            color: '#6c757d'
                        }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: '#f8f9fa',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1.5rem'
                            }}>
                                <ShoppingCart size={32} opacity={0.3} />
                            </div>
                            <h4 style={{ color: '#1a1a2e', margin: '0 0 0.5rem 0' }}>Your bag is empty</h4>
                            <p style={{ fontSize: '0.9rem', maxWidth: '250px', lineHeight: '1.5' }}>
                                Looks like you haven't added any toys to your bag yet.
                            </p>
                            <button
                                onClick={handleClose}
                                className="btn-buy"
                                style={{ marginTop: '2rem', padding: '12px 30px' }}
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div style={{ padding: '1.5rem 0' }}>
                            {cart.map(item => {
                                const issue = getIssue(item.product_id);
                                const isOutOfStock = issue?.out_of_stock || item.stock === 0;
                                const isLimited = issue && !issue.out_of_stock;

                                return (
                                    <div
                                        key={item.product_id}
                                        style={{
                                            display: 'flex',
                                            gap: '1.25rem',
                                            padding: '1.25rem 0',
                                            borderBottom: '1px solid #f8f9fa',
                                            opacity: isOutOfStock ? 0.65 : 1
                                        }}
                                    >
                                        {/* Product Thumbnail */}
                                        <div style={{
                                            width: '90px',
                                            height: '90px',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            background: '#f8f9fa',
                                            flexShrink: 0,
                                            border: isOutOfStock ? '1.5px solid #fed7d7' : '1px solid #f0f0f0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            position: 'relative'
                                        }}>
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        filter: isOutOfStock ? 'grayscale(0.7)' : 'none'
                                                    }}
                                                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                />
                                            ) : null}
                                            <div style={{
                                                display: item.image_url ? 'none' : 'flex',
                                                fontSize: '2.5rem',
                                                color: '#adb5bd'
                                            }}>
                                                🧸
                                            </div>
                                        </div>

                                        {/* Product Details */}
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                                                    <div>
                                                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600', color: '#1a1a2e', lineHeight: '1.4' }}>
                                                            {item.name}
                                                        </h4>
                                                        {/* Stock Issue Badge */}
                                                        {isOutOfStock && (
                                                            <span style={{
                                                                display: 'inline-block',
                                                                marginTop: '4px',
                                                                padding: '2px 8px',
                                                                background: '#fed7d7',
                                                                color: '#c53030',
                                                                borderRadius: '4px',
                                                                fontSize: '0.7rem',
                                                                fontWeight: '700',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.4px'
                                                            }}>
                                                                Sold Out
                                                            </span>
                                                        )}
                                                        {isLimited && (
                                                            <span style={{
                                                                display: 'inline-block',
                                                                marginTop: '4px',
                                                                padding: '2px 8px',
                                                                background: '#fef3c7',
                                                                color: '#92400e',
                                                                borderRadius: '4px',
                                                                fontSize: '0.7rem',
                                                                fontWeight: '700',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.4px'
                                                            }}>
                                                                Only {issue.available} left
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => removeFromCart(item.product_id)}
                                                        style={{ background: 'none', border: 'none', color: '#adb5bd', cursor: 'pointer', padding: 0 }}
                                                        onMouseEnter={e => e.target.style.color = 'var(--error)'}
                                                        onMouseLeave={e => e.target.style.color = '#adb5bd'}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#6c757d' }}>
                                                    ₹{item.price.toLocaleString()}
                                                </p>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    background: '#f8f9fa',
                                                    borderRadius: '30px',
                                                    padding: '4px',
                                                    opacity: isOutOfStock ? 0.4 : 1,
                                                    pointerEvents: isOutOfStock ? 'none' : 'auto'
                                                }}>
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, -1)}
                                                        disabled={item.quantity <= 1 || isOutOfStock}
                                                        style={{
                                                            width: '24px', height: '24px', borderRadius: '50%', border: 'none',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                                                            background: '#fff', color: '#1a1a2e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                                        }}
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span style={{ padding: '0 12px', fontSize: '0.85rem', fontWeight: '700', minWidth: '30px', textAlign: 'center' }}>
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, 1)}
                                                        disabled={item.quantity >= item.stock || isOutOfStock}
                                                        style={{
                                                            width: '24px', height: '24px', borderRadius: '50%', border: 'none',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer',
                                                            background: '#fff', color: '#1a1a2e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                                        }}
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                                <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '0.95rem' }}>
                                                    ₹{(item.price * item.quantity).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {cart.length > 0 && (
                    <div style={{
                        padding: '2rem',
                        borderTop: '1px solid #f0f0f0',
                        background: '#fff',
                        boxShadow: '0 -10px 20px rgba(0,0,0,0.02)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <span style={{ fontSize: '0.95rem', color: '#6c757d', fontWeight: '500' }}>Subtotal</span>
                            <span style={{ fontSize: '1.4rem', fontWeight: '800', color: '#1a1a2e' }}>₹{total.toLocaleString()}</span>
                        </div>

                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {hasStockIssues ? (
                                <div style={{
                                    width: '100%',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: '#f8f9fa',
                                    border: '1.5px solid #fed7d7',
                                    color: '#c53030',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    textAlign: 'center',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}>
                                    <AlertTriangle size={16} />
                                    Remove sold-out items to checkout
                                </div>
                            ) : (
                                <Link to="/checkout" onClick={handleClose} style={{ textDecoration: 'none' }}>
                                    <button className="btn-buy" style={{
                                        width: '100%',
                                        padding: '16px',
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        fontWeight: '700',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px'
                                    }}>
                                        Checkout Now <ArrowRight size={18} />
                                    </button>
                                </Link>
                            )}
                            <Link to="/cart" onClick={handleClose} style={{ textDecoration: 'none' }}>
                                <button style={{
                                    width: '100%',
                                    padding: '14px',
                                    borderRadius: '12px',
                                    border: '1px solid #e9ecef',
                                    background: '#fff',
                                    color: '#1a1a2e',
                                    fontSize: '0.95rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                    onMouseEnter={e => e.target.style.background = '#f8f9fa'}
                                    onMouseLeave={e => e.target.style.background = '#fff'}
                                >
                                    View Full Bag
                                </button>
                            </Link>
                        </div>

                        <p style={{ textAlign: 'center', color: '#adb5bd', fontSize: '0.75rem', marginTop: '1.25rem', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                            Secure Checkout Powered by Razorpay
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartModal;
