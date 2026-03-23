import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import {
    Trash2, Plus, Minus, ArrowLeft,
    ShoppingBag, ShieldCheck, Truck, RotateCcw, AlertTriangle
} from 'lucide-react';

function Cart() {
    const { cart, removeFromCart, updateQuantity, validateCart, stockIssues } = useContext(CartContext);
    const navigate = useNavigate();
    const [validating, setValidating] = useState(false);

    // Validate stock on mount
    useEffect(() => {
        if (cart.length > 0) {
            setValidating(true);
            validateCart().finally(() => setValidating(false));
        }
    }, []);

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 0; // Free shipping for now
    const total = subtotal + shipping;

    const hasStockIssues = stockIssues.length > 0;
    const getIssue = (productId) => stockIssues.find(i => i.product_id === productId);

    if (cart.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '8rem 0' }}>
                <div style={{
                    width: '100px', height: '100px', background: '#f8f9fa',
                    borderRadius: '50%', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', margin: '0 auto 2rem'
                }}>
                    <ShoppingBag size={48} color="#adb5bd" strokeWidth={1} />
                </div>
                <h2 style={{ fontSize: '2rem', color: '#1a1a2e', marginBottom: '1rem' }}>Your bag is empty</h2>
                <p style={{ color: '#6c757d', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
                    Items remain in your bag for 30 days. Don't miss out on your favorites!
                </p>
                <Link to="/">
                    <button className="btn-buy" style={{ padding: '15px 40px' }}>
                        Continue Shopping
                    </button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '4rem 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '3rem' }}>
                <button
                    onClick={() => navigate('/')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6c757d', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                    <ArrowLeft size={18} /> Back to Shop
                </button>
                <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '800', color: '#1a1a2e' }}>Shopping Bag</h1>
            </div>

            {hasStockIssues && !validating && (
                <div style={{
                    marginBottom: '2rem',
                    padding: '1.5rem',
                    background: '#fff5f5',
                    border: '1px solid #fed7d7',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    color: '#c53030'
                }}>
                    <AlertTriangle size={24} />
                    <div>
                        <strong style={{ fontSize: '1.1rem' }}>Some items in your bag are no longer available.</strong>
                        <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem' }}>Please remove sold-out items before proceeding to checkout.</p>
                    </div>
                </div>
            )}

            {validating && (
                <div style={{ marginBottom: '2rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Verifying stock availability...
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 380px',
                gap: '3rem',
                alignItems: 'start'
            }}>
                {/* Cart Items List */}
                <div style={{ background: '#fff', borderRadius: '24px', padding: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid #f0f0f0', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#adb5bd', textTransform: 'uppercase', letterSpacing: '1px' }}>Product Details</span>
                        <div style={{ display: 'flex', gap: '4rem' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#adb5bd', textTransform: 'uppercase', letterSpacing: '1px', width: '100px', textAlign: 'center' }}>Quantity</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#adb5bd', textTransform: 'uppercase', letterSpacing: '1px', width: '80px', textAlign: 'right' }}>Total</span>
                        </div>
                    </div>

                    {cart.map(item => (
                        <div key={item.product_id} style={{ display: 'flex', alignItems: 'center', padding: '2rem 0', borderBottom: '1px solid #f8f9fa' }}>
                            {/* Product Info */}
                            <div style={{ display: 'flex', gap: '1.5rem', flex: 1 }}>
                                <div style={{
                                    width: '120px', height: '120px', borderRadius: '16px',
                                    overflow: 'hidden', background: '#f8f9fa', border: '1px solid #f0f0f0',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                        />
                                    ) : null}
                                    <div style={{
                                        display: item.image_url ? 'none' : 'flex',
                                        fontSize: '3.5rem',
                                        color: '#adb5bd'
                                    }}>
                                        🧸
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: '700', color: '#1a1a2e' }}>{item.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <p style={{ color: 'var(--accent)', fontWeight: '700', margin: 0 }}>₹{item.price.toLocaleString()}</p>

                                        {/* Stock Badges */}
                                        {(getIssue(item.product_id)?.out_of_stock || item.stock === 0) && (
                                            <span style={{
                                                padding: '2px 10px', background: '#fed7d7', color: '#c53030',
                                                borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800',
                                                textTransform: 'uppercase'
                                            }}>
                                                Sold Out
                                            </span>
                                        )}
                                        {getIssue(item.product_id) && !getIssue(item.product_id)?.out_of_stock && (
                                            <span style={{
                                                padding: '2px 10px', background: '#fef3c7', color: '#92400e',
                                                borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800',
                                                textTransform: 'uppercase'
                                            }}>
                                                Only {getIssue(item.product_id).available} left
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.product_id)}
                                        style={{
                                            background: 'none', border: 'none', color: '#adb5bd',
                                            fontSize: '0.85rem', textDecoration: 'underline',
                                            cursor: 'pointer', display: 'flex', alignItems: 'center',
                                            gap: '5px', padding: 0, marginTop: '12px'
                                        }}
                                        onMouseEnter={e => e.target.style.color = 'var(--error)'}
                                        onMouseLeave={e => e.target.style.color = '#adb5bd'}
                                    >
                                        <Trash2 size={14} /> Remove Item
                                    </button>
                                </div>
                            </div>

                            {/* Quantity and Total */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4rem' }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', background: '#f8f9fa',
                                    borderRadius: '30px', padding: '6px', width: 'fit-content',
                                    opacity: (getIssue(item.product_id)?.out_of_stock || item.stock === 0) ? 0.4 : 1,
                                    pointerEvents: (getIssue(item.product_id)?.out_of_stock || item.stock === 0) ? 'none' : 'auto'
                                }}>
                                    <button
                                        onClick={() => updateQuantity(item.product_id, -1)}
                                        disabled={item.quantity <= 1 || (getIssue(item.product_id)?.out_of_stock || item.stock === 0)}
                                        style={{
                                            width: '28px', height: '28px', borderRadius: '50%', border: 'none',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                                            background: '#fff', color: '#1a1a2e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                        }}
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span style={{ padding: '0 15px', fontSize: '1rem', fontWeight: '700', minWidth: '40px', textAlign: 'center' }}>
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => updateQuantity(item.product_id, 1)}
                                        disabled={item.quantity >= item.stock || (getIssue(item.product_id)?.out_of_stock || item.stock === 0)}
                                        style={{
                                            width: '28px', height: '28px', borderRadius: '50%', border: 'none',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer',
                                            background: '#fff', color: '#1a1a2e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                        }}
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <div style={{ width: '80px', textAlign: 'right' }}>
                                    <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#1a1a2e' }}>
                                        ₹{(item.price * item.quantity).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}

                    <div style={{ marginTop: '2.5rem', padding: '2rem', background: '#f8f9fa', borderRadius: '20px', display: 'flex', justifyContent: 'space-around' }}>
                        <div style={{ textAlign: 'center' }}>
                            <ShieldCheck size={24} color="var(--accent)" style={{ marginBottom: '8px' }} />
                            <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1a1a2e' }}>Secure Payment</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <Truck size={24} color="var(--accent)" style={{ marginBottom: '8px' }} />
                            <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1a1a2e' }}>Free Delivery</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <RotateCcw size={24} color="var(--accent)" style={{ marginBottom: '8px' }} />
                            <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1a1a2e' }}>Easy Returns</div>
                        </div>
                    </div>
                </div>

                {/* Summary Panel */}
                <div style={{ background: '#fff', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', position: 'sticky', top: '2rem' }}>
                    <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.5rem', fontWeight: '800', color: '#1a1a2e' }}>Order Summary</h3>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6c757d' }}>
                            <span>Subtotal</span>
                            <span style={{ fontWeight: '600', color: '#1a1a2e' }}>₹{subtotal.toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6c757d' }}>
                            <span>Shipping</span>
                            <span style={{ fontWeight: '600', color: '#27ae60' }}>FREE</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6c757d' }}>
                            <span>Tax Estimate</span>
                            <span style={{ fontWeight: '600', color: '#1a1a2e' }}>₹0</span>
                        </div>
                        <div style={{ height: '1px', background: '#f0f0f0', margin: '0.5rem 0' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1a1a2e' }}>Total Amount</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent)' }}>₹{total.toLocaleString()}</span>
                        </div>
                    </div>

                    {hasStockIssues ? (
                        <div style={{
                            padding: '18px',
                            background: '#fff5f5',
                            border: '1.5px solid #fed7d7',
                            borderRadius: '16px',
                            color: '#c53030',
                            textAlign: 'center',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            marginBottom: '1rem'
                        }}>
                            <AlertTriangle size={20} />
                            Remove sold-out items to proceed
                        </div>
                    ) : (
                        <Link to="/checkout" style={{ textDecoration: 'none' }}>
                            <button className="btn-buy" style={{
                                width: '100%',
                                padding: '18px',
                                borderRadius: '16px',
                                fontSize: '1.1rem',
                                fontWeight: '700',
                                marginBottom: '1rem',
                                boxShadow: '0 10px 20px rgba(187, 134, 252, 0.2)'
                            }}>
                                Proceed to Checkout
                            </button>
                        </Link>
                    )}

                    <p style={{ textAlign: 'center', color: '#adb5bd', fontSize: '0.85rem', marginBottom: '2rem' }}>
                        Prices include GST and all applicable taxes
                    </p>

                    <div style={{ background: 'rgba(39, 174, 96, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(39, 174, 96, 0.1)' }}>
                        <p style={{ margin: 0, color: '#27ae60', fontSize: '0.85rem', textAlign: 'center', fontWeight: '600' }}>
                            🎉 You saved ₹499 on shipping costs!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;
