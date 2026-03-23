import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';

function ProductList() {
    const [products, setProducts] = useState([]);
    const { categoryName } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const { addToCart, cart } = useContext(CartContext);
    const { showNotification } = useNotification();

    const searchTerm = searchParams.get('search') || '';
    const categoryFromQuery = searchParams.get('category') || '';

    useEffect(() => {
        // Fetch products from backend
        fetch('/api/products')
            .then(res => res.json())
            .then(data => setProducts(data))
            .catch(err => console.error('Error fetching products:', err));
    }, []);

    useEffect(() => {
        // Priority: categoryName from URL path, then category from query param
        if (categoryName) {
            setSelectedCategory(categoryName);
            document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
        } else if (categoryFromQuery) {
            setSelectedCategory(categoryFromQuery);
        } else {
            setSelectedCategory('All');
        }
    }, [categoryName, categoryFromQuery]);

    const [sortBy, setSortBy] = useState('newest');

    const handleAddToCart = (product) => {
        addToCart(product);
    };

    const getCartQuantity = (productId) => {
        const item = cart.find(i => i.product_id === productId);
        return item ? item.quantity : 0;
    };

    const handleCategoryClick = (cat) => {
        if (cat === 'All') navigate('/products');
        else navigate(`/category/${cat}`);
    };

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    }).sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0; // default newest/none
    });

    return (
        <div>
            {/* Breadcrumbs */}
            <div style={{ background: '#f8f9fa', borderBottom: '1px solid #eee', padding: '15px 0' }}>
                <div className="container" style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                    <span onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>Home</span>
                    <span style={{ margin: '0 10px' }}>/</span>
                    <span onClick={() => navigate('/products')} style={{ cursor: 'pointer', color: selectedCategory === 'All' ? 'var(--accent)' : 'inherit' }}>Products</span>
                    {selectedCategory !== 'All' && (
                        <>
                            <span style={{ margin: '0 10px' }}>/</span>
                            <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{selectedCategory}</span>
                        </>
                    )}
                </div>
            </div>

            {/* Header with Sort */}
            <div className="container" style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <h1 style={{ margin: 0, fontSize: '2rem', color: '#1a1a2e' }}>
                    {selectedCategory === 'All' ? 'Our Collection' : selectedCategory}
                </h1>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <label style={{ fontSize: '0.9rem', color: '#6c757d' }}>Sort By:</label>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ padding: '8px 15px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                        <option value="newest">Featured</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                    </select>
                </div>
            </div>

            {/* Search and Categories */}
            <div className="container">
                <h2 className="section-title">Browse Categories</h2>
                <div className="category-strip">
                    {['All', 'Construction', 'Dolls', 'Vehicles', 'Board Games', 'Outdoor', 'Soft Toys', 'Card Games', 'Arts'].map(cat => (
                        <div
                            key={cat}
                            className="category-item"
                            onClick={() => handleCategoryClick(cat)}
                            style={{ color: selectedCategory === cat ? 'var(--accent)' : '' }}
                        >
                            <div className="cat-circle" style={{ borderColor: selectedCategory === cat ? 'var(--accent)' : '' }}>
                                {cat === 'All' ? '∞' : cat[0]}
                            </div>
                            <span className="cat-name">{cat}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Products */}
            <div className="container" id="trending">
                <h2 className="section-title">{selectedCategory === 'All' ? 'Trending Now' : `${selectedCategory} Toys`}</h2>

                {filteredProducts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '100px 20px', background: '#f8f9fa', borderRadius: '24px', margin: '40px 0' }}>
                        <span style={{ fontSize: '4rem', marginBottom: '20px', display: 'block' }}>🔍</span>
                        <h3 style={{ fontSize: '1.5rem', color: '#1a1a2e', marginBottom: '10px' }}>No toys found matching your search.</h3>
                        <p style={{ color: '#6c757d', marginBottom: '30px' }}>Try adjusting your filters or searching for something else.</p>
                        <button
                            onClick={() => {
                                setSelectedCategory('All');
                                navigate('/products');
                            }}
                            className="btn-buy"
                            style={{ padding: '12px 30px' }}
                        >
                            Clear All Filters
                        </button>
                    </div>
                ) : (
                    <div className="product-grid">
                        {filteredProducts.map(product => (
                            <div key={product.id} className="product-card">
                                <div
                                    className="product-img-wrap"
                                    onClick={() => navigate(`/product/${product.id}`)}
                                    style={{ cursor: 'pointer', position: 'relative' }}
                                >
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        loading="lazy"
                                        style={{ filter: product.stock === 0 ? 'grayscale(0.8)' : 'none' }}
                                    />
                                    {product.stock === 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '15px',
                                            right: '15px',
                                            padding: '6px 12px',
                                            background: 'var(--error)',
                                            color: '#fff',
                                            fontSize: '0.75rem',
                                            fontWeight: '800',
                                            borderRadius: '6px',
                                            boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                                        }}>
                                            OUT OF STOCK
                                        </div>
                                    )}
                                </div>
                                <div className="product-info">
                                    <div
                                        onClick={() => navigate(`/product/${product.id}`)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 'bold', textTransform: 'uppercase' }}>{product.category}</div>
                                            {product.stock > 0 && (
                                                <span style={{ fontSize: '0.75rem', color: product.stock <= 5 ? 'var(--error)' : 'var(--text-secondary)', fontWeight: '600' }}>
                                                    {product.stock} available
                                                </span>
                                            )}
                                        </div>
                                        <div className="product-name">{product.name}</div>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0.5rem 0', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {product.description}
                                        </p>
                                        <div className="product-price">₹{product.price.toLocaleString()}</div>
                                    </div>
                                    <button
                                        className="btn-buy"
                                        onClick={() => handleAddToCart(product)}
                                        disabled={product.stock === 0 || getCartQuantity(product.id) >= product.stock}
                                        style={{
                                            background: product.stock === 0 || getCartQuantity(product.id) >= product.stock ? '#ccc' : '',
                                            cursor: product.stock === 0 || getCartQuantity(product.id) >= product.stock ? 'not-allowed' : 'pointer'
                                        }}
                                    >
                                        {product.stock === 0 ? 'Sold Out' : (getCartQuantity(product.id) >= product.stock ? 'Limit Reached' : 'Add to Cart')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer style={{ background: '#000', color: 'var(--text-secondary)', padding: '3rem 0', marginTop: '4rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <p>&copy; 2024 ToyStore. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

export default ProductList;
