import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
    const navigate = useNavigate();
    const [featuredProducts, setFeaturedProducts] = useState([]);

    const categories = [
        { name: 'Construction', emoji: '🏗️', description: 'Building blocks and construction sets' },
        { name: 'Dolls', emoji: '🎎', description: 'Dolls and dollhouses' },
        { name: 'Vehicles', emoji: '🚗', description: 'Cars, trucks, and vehicles' },
        { name: 'Board Games', emoji: '🎲', description: 'Fun board games for family' },
        { name: 'Outdoor', emoji: '⚽', description: 'Sports and outdoor toys' },
        { name: 'Soft Toys', emoji: '🧸', description: 'Plush and soft toys' },
        { name: 'Card Games', emoji: '🃏', description: 'Playing cards and card games' },
        { name: 'Arts', emoji: '🎨', description: 'Art and craft supplies' }
    ];

    useEffect(() => {
        fetch('/api/products')
            .then(res => res.json())
            .then(data => setFeaturedProducts(data.slice(0, 8)))
            .catch(err => console.error('Error fetching products:', err));
    }, []);

    const handleCategoryClick = (categoryName) => {
        navigate(`/products?category=${categoryName}`);
    };

    return (
        <div style={{ background: '#ffffff', minHeight: '100vh' }}>
            {/* Hero Section */}
            <section style={{
                position: 'relative',
                minHeight: '550px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                overflow: 'hidden'
            }}>
                {/* Decorative Elements */}
                <div style={{
                    position: 'absolute',
                    width: '400px',
                    height: '400px',
                    borderRadius: '50%',
                    background: 'rgba(220, 53, 69, 0.15)',
                    top: '-100px',
                    right: '-100px',
                    filter: 'blur(60px)'
                }} />

                <div style={{
                    position: 'relative',
                    zIndex: 1,
                    textAlign: 'center',
                    padding: '40px 20px',
                    maxWidth: '900px'
                }}>
                    <h1 style={{
                        fontSize: 'clamp(3rem, 7vw, 5rem)',
                        fontFamily: "'Outfit', sans-serif",
                        fontWeight: '800',
                        marginBottom: '1.5rem',
                        color: '#ffffff',
                        lineHeight: '1.1',
                        letterSpacing: '-2px'
                    }}>
                        Play Beyond Limits.
                    </h1>

                    <p style={{
                        fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                        marginBottom: '40px',
                        color: 'rgba(255, 255, 255, 0.85)',
                        fontWeight: '400',
                        maxWidth: '650px',
                        margin: '0 auto 40px',
                        lineHeight: '1.7'
                    }}>
                        Discover the most innovative toys and collectibles in the Store.
                        Quality products for endless fun and learning.
                    </p>

                    <button
                        onClick={() => navigate('/products')}
                        style={{
                            background: '#dc3545',
                            color: '#ffffff',
                            padding: '18px 48px',
                            fontSize: '1.1rem',
                            fontWeight: '700',
                            border: 'none',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            boxShadow: '0 8px 30px rgba(220, 53, 69, 0.5)',
                            transition: 'all 0.3s ease',
                            textTransform: 'uppercase',
                            letterSpacing: '1px'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-4px)';
                            e.target.style.boxShadow = '0 12px 40px rgba(220, 53, 69, 0.6)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 8px 30px rgba(220, 53, 69, 0.5)';
                        }}
                    >
                        Shop Now
                    </button>
                </div>
            </section>

            {/* Categories Section */}
            <section style={{ padding: '80px 20px', maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                    <h2 style={{
                        fontSize: 'clamp(2rem, 4vw, 2.8rem)',
                        fontFamily: "'Outfit', sans-serif",
                        fontWeight: '700',
                        color: '#1a1a2e',
                        marginBottom: '12px'
                    }}>
                        Shop by Category
                    </h2>
                    <p style={{
                        fontSize: '1.1rem',
                        color: '#6c757d',
                        maxWidth: '550px',
                        margin: '0 auto',
                        lineHeight: '1.6'
                    }}>
                        Browse our collection of premium toys across various categories
                    </p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '24px'
                }}>
                    {categories.map((category) => (
                        <div
                            key={category.name}
                            onClick={() => handleCategoryClick(category.name)}
                            style={{
                                background: '#ffffff',
                                padding: '35px 24px',
                                borderRadius: '16px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                textAlign: 'center',
                                border: '1px solid #e9ecef',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-8px)';
                                e.currentTarget.style.boxShadow = '0 15px 35px rgba(220, 53, 69, 0.12)';
                                e.currentTarget.style.borderColor = '#dc3545';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)';
                                e.currentTarget.style.borderColor = '#e9ecef';
                            }}
                        >
                            <div style={{ fontSize: '3.5rem', marginBottom: '18px' }}>
                                {category.emoji}
                            </div>
                            <h3 style={{
                                fontSize: '1.25rem',
                                marginBottom: '8px',
                                color: '#1a1a2e',
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: '600'
                            }}>
                                {category.name}
                            </h3>
                            <p style={{
                                color: '#6c757d',
                                fontSize: '0.95rem',
                                margin: 0,
                                lineHeight: '1.5'
                            }}>
                                {category.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Featured Products Section */}
            <section style={{ padding: '80px 20px', background: '#f8f9fa' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                        <h2 style={{
                            fontSize: 'clamp(2rem, 4vw, 2.8rem)',
                            fontFamily: "'Outfit', sans-serif",
                            fontWeight: '700',
                            color: '#1a1a2e',
                            marginBottom: '12px'
                        }}>
                            Featured Products
                        </h2>
                        <p style={{
                            fontSize: '1.1rem',
                            color: '#6c757d',
                            lineHeight: '1.6'
                        }}>
                            Check out our most popular toys this season
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '24px'
                    }}>
                        {featuredProducts.map((product) => (
                            <div
                                key={product.id}
                                onClick={() => navigate(`/product/${product.id}`)}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    border: '1px solid #e9ecef',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-6px)';
                                    e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.08)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)';
                                }}
                            >
                                <div style={{
                                    height: '240px',
                                    background: '#f8f9fa',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden'
                                }}>
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    ) : (
                                        <span style={{ fontSize: '4rem' }}>🧸</span>
                                    )}
                                </div>
                                <div style={{ padding: '24px' }}>
                                    <span style={{
                                        fontSize: '0.8rem',
                                        color: '#dc3545',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}>
                                        {product.category}
                                    </span>
                                    <h3 style={{
                                        fontSize: '1.2rem',
                                        marginTop: '8px',
                                        marginBottom: '12px',
                                        color: '#1a1a2e',
                                        fontWeight: '700'
                                    }}>
                                        {product.name}
                                    </h3>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <p style={{
                                            fontSize: '1.4rem',
                                            fontWeight: '800',
                                            color: '#dc3545',
                                            margin: 0
                                        }}>
                                            ₹{product.price?.toLocaleString()}
                                        </p>
                                        <span style={{ color: '#ffc107', fontSize: '0.9rem' }}>⭐⭐⭐⭐⭐</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '60px' }}>
                        <button
                            onClick={() => navigate('/products')}
                            style={{
                                background: '#1a1a2e',
                                color: '#ffffff',
                                padding: '16px 48px',
                                fontSize: '1rem',
                                fontWeight: '700',
                                border: 'none',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = '#0f3460';
                                e.target.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = '#1a1a2e';
                                e.target.style.transform = 'translateY(0)';
                            }}
                        >
                            View All Products →
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default HomePage;
