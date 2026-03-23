import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart, cart } = useContext(CartContext);
    const { showNotification } = useNotification();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        fetch(`/api/products/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Product not found');
                return res.json();
            })
            .then(data => {
                setProduct(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    const handleAddToCart = () => {
        addToCart(product, quantity);
    };

    const handleBuyNow = () => {
        addToCart(product, quantity);
        navigate('/checkout');
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
            <div className="loader">Loading...</div>
        </div>
    );

    if (!product) return (
        <div style={{ textAlign: 'center', padding: '100px' }}>
            <h2>Product Not Found</h2>
            <button onClick={() => navigate('/products')} className="btn-buy" style={{ marginTop: '20px' }}>Back to Shop</button>
        </div>
    );

    return (
        <div style={{ background: '#ffffff', minHeight: '100vh', padding: '120px 20px 80px' }}>
            <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{ background: 'none', border: 'none', color: '#6c757d', cursor: 'pointer', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}
                >
                    ← Back to results
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '60px' }}>
                    {/* Image Section */}
                    <div style={{
                        background: '#f8f9fa',
                        borderRadius: '24px',
                        padding: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                        position: 'relative'
                    }}>
                        {product.image_url ? (
                            <img
                                src={product.image_url}
                                alt={product.name}
                                style={{ width: '100%', maxHeight: '500px', objectFit: 'contain', borderRadius: '12px' }}
                            />
                        ) : (
                            <span style={{ fontSize: '10rem' }}>🧸</span>
                        )}
                        {product.stock <= 5 && product.stock > 0 && (
                            <span style={{ position: 'absolute', top: '20px', left: '20px', background: 'var(--error)', color: '#fff', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '800', boxShadow: 'var(--shadow-md)' }}>
                                {product.stock === 1 ? 'Last One Left!' : `Only ${product.stock} Left!`}
                            </span>
                        )}
                    </div>

                    {/* Content Section */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <span
                                onClick={() => navigate(`/category/${product.category}`)}
                                style={{
                                    color: '#dc3545',
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '2px',
                                    fontSize: '0.9rem',
                                    cursor: 'pointer'
                                }}
                            >
                                {product.category}
                            </span>
                            <span style={{
                                fontSize: '0.85rem',
                                padding: '4px 10px',
                                borderRadius: '4px',
                                background: product.stock > 0 ? '#e8f5e9' : '#ffebee',
                                color: product.stock > 0 ? '#2e7d32' : '#c62828',
                                fontWeight: '600'
                            }}>
                                {product.stock > 0 ? `● ${product.stock} Items in Stock` : '● Out of Stock'}
                            </span>
                        </div>

                        <h1 style={{
                            fontSize: 'clamp(2rem, 5vw, 3rem)',
                            color: '#1a1a2e',
                            fontFamily: "'Outfit', sans-serif",
                            fontWeight: '800',
                            marginBottom: '20px',
                            lineHeight: '1.2'
                        }}>
                            {product.name}
                        </h1>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                            <div style={{ color: '#ffc107', fontSize: '1.2rem' }}>⭐⭐⭐⭐⭐</div>
                            <span style={{ color: '#6c757d', fontSize: '0.9rem' }}>(48 Reviews)</span>
                        </div>

                        <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#dc3545', marginBottom: '30px' }}>
                            ₹{product.price?.toLocaleString()}
                        </div>

                        <div style={{
                            padding: '25px',
                            background: '#f8f9fa',
                            borderRadius: '16px',
                            marginBottom: '40px',
                            lineHeight: '1.8',
                            color: '#495057'
                        }}>
                            <h3 style={{ color: '#1a1a2e', marginBottom: '10px', fontSize: '1.1rem' }}>Description</h3>
                            {product.description || "No description available for this product yet. It's a high-quality toy designed for maximum fun and durability."}
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', marginBottom: '40px' }}>
                            {(() => {
                                const currentCartItem = cart.find(item => item.product_id === product.id);
                                const currentCartQty = currentCartItem ? currentCartItem.quantity : 0;
                                const remainingStock = Math.max(0, product.stock - currentCartQty);
                                const isLimitReached = remainingStock === 0;

                                return (
                                    <>
                                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #dee2e6', borderRadius: '12px', overflow: 'hidden' }}>
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                disabled={isLimitReached}
                                                style={{ padding: '15px 20px', border: 'none', background: '#fff', cursor: isLimitReached ? 'not-allowed' : 'pointer', fontSize: '1.2rem', opacity: isLimitReached ? 0.5 : 1 }}
                                            >
                                                -
                                            </button>
                                            <div style={{ width: '50px', textAlign: 'center', fontWeight: '700' }}>{quantity}</div>
                                            <button
                                                onClick={() => setQuantity(Math.min(remainingStock, quantity + 1))}
                                                disabled={quantity >= remainingStock}
                                                style={{
                                                    padding: '15px 20px',
                                                    border: 'none',
                                                    background: '#fff',
                                                    cursor: quantity >= remainingStock ? 'not-allowed' : 'pointer',
                                                    fontSize: '1.2rem',
                                                    opacity: quantity >= remainingStock ? 0.3 : 1
                                                }}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            onClick={handleAddToCart}
                                            className="btn-buy"
                                            disabled={product.stock === 0 || isLimitReached}
                                            style={{
                                                flex: 1,
                                                padding: '18px',
                                                borderRadius: '12px',
                                                fontSize: '1.1rem',
                                                fontWeight: '700',
                                                opacity: product.stock === 0 || isLimitReached ? 0.6 : 1,
                                                background: product.stock === 0 || isLimitReached ? '#ccc' : '',
                                                cursor: product.stock === 0 || isLimitReached ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {product.stock === 0 ? 'Out of Stock' : (isLimitReached ? 'Limit Reached' : 'Add to Cart')}
                                        </button>

                                        <button
                                            onClick={handleBuyNow}
                                            disabled={product.stock === 0 || isLimitReached}
                                            style={{
                                                flex: 1,
                                                padding: '18px',
                                                background: product.stock === 0 || isLimitReached ? '#eee' : '#1a1a2e',
                                                color: product.stock === 0 || isLimitReached ? '#999' : '#fff',
                                                border: 'none',
                                                borderRadius: '12px',
                                                fontSize: '1.1rem',
                                                fontWeight: '700',
                                                cursor: product.stock === 0 || isLimitReached ? 'not-allowed' : 'pointer',
                                                opacity: product.stock === 0 || isLimitReached ? 0.6 : 1
                                            }}
                                        >
                                            {product.stock === 0 ? 'Unavailable' : (isLimitReached ? 'Limit Reached' : 'Buy It Now')}
                                        </button>
                                    </>
                                );
                            })()}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', borderTop: '1px solid #eee', paddingTop: '30px' }}>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.5rem' }}>🚚</span>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>Free Delivery</div>
                                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>Orders over ₹1000</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.5rem' }}>🛡️</span>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>Secure Checkout</div>
                                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>100% Protected Payments</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related section could go here */}
            </div>
        </div>
    );
}

export default ProductDetails;
