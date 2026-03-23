import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import CartModal from './CartModal';

function Navbar() {
    const { cart } = useContext(CartContext);
    const { user, logout } = useContext(AuthContext);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showCartModal, setShowCartModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [allProducts, setAllProducts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const navigate = useNavigate();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    useEffect(() => {
        fetch('/api/products')
            .then(res => res.json())
            .then(data => setAllProducts(data))
            .catch(err => console.error('Error fetching products for suggestions:', err));
    }, []);

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.length > 1) {
            const filtered = allProducts.filter(p =>
                p.name.toLowerCase().includes(query.toLowerCase()) ||
                p.category.toLowerCase().includes(query.toLowerCase())
            ).slice(0, 5);
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        // Keep the live search navigation if already on products page or for global search
        navigate(`/products?search=${query}`, { replace: true });
    };

    const handleSuggestionClick = (productId) => {
        navigate(`/product/${productId}`);
        setShowSuggestions(false);
        setSearchQuery('');
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            {showCartModal && <CartModal onClose={() => setShowCartModal(false)} />}
            <nav className="navbar">
                <div className="container nav-content">
                    <Link to="/" className="nav-logo" onClick={() => setSearchQuery('')}>
                        <span style={{ fontSize: '2rem' }}></span> ToyStore
                    </Link>

                    <div className="nav-links">
                        {user?.role === 'customer' && <Link to="/products" className="nav-link" onClick={() => setSearchQuery('')}>Toys</Link>}
                        {user?.role === 'admin' && (
                            <Link to="/admin" className="nav-link" style={{ color: 'var(--accent)' }}>
                                {user.username.toLowerCase() === 'admin' ? 'Admin' : 'Staff'}
                            </Link>
                        )}
                        {user?.role === 'staff' && (
                            <Link to="/staff" className="nav-link" style={{ color: 'var(--accent)' }}>
                                Staff Panel
                            </Link>
                        )}
                        {user?.role === 'courier' && <Link to="/courier" className="nav-link" style={{ color: 'var(--accent)' }}>Courier</Link>}
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <div style={{ position: 'relative' }}>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setShowSuggestions(false);
                                    navigate(`/products?search=${searchQuery}`);
                                }}
                                style={{ display: 'flex', alignItems: 'center' }}
                            >
                                <input
                                    name="search"
                                    type="text"
                                    placeholder="Search toys..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
                                    autoComplete="off"
                                    style={{
                                        padding: '10px 45px 10px 20px',
                                        borderRadius: '30px',
                                        border: '1px solid #ddd',
                                        background: '#f8f9fa',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        width: '180px',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onFocusCapture={(e) => {
                                        e.target.style.width = '240px';
                                        e.target.style.background = '#fff';
                                        e.target.style.borderColor = 'var(--accent)';
                                    }}
                                    onBlur={() => {
                                        // Delay to allow item click
                                        setTimeout(() => setShowSuggestions(false), 200);
                                    }}
                                />
                                <button
                                    type="submit"
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        background: 'none',
                                        border: 'none',
                                        padding: 0,
                                        fontSize: '1.1rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#6c757d'
                                    }}
                                >
                                    🔍
                                </button>
                            </form>

                            {/* Search Suggestions */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="glass-panel" style={{
                                    position: 'absolute',
                                    top: '110%',
                                    left: 0,
                                    width: '100%',
                                    minWidth: '240px',
                                    borderRadius: '12px',
                                    padding: '8px 0',
                                    zIndex: 1001,
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                                    overflow: 'hidden'
                                }}>
                                    {suggestions.map(p => (
                                        <div
                                            key={p.id}
                                            onClick={() => handleSuggestionClick(p.id)}
                                            style={{
                                                padding: '10px 15px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                transition: 'background 0.2s'
                                            }}
                                            className="nav-item-hover"
                                        >
                                            <img
                                                src={p.image_url}
                                                alt={p.name}
                                                style={{ width: '35px', height: '35px', borderRadius: '4px', objectFit: 'cover' }}
                                            />
                                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                                <div style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>₹{p.price.toLocaleString()} in {p.category}</div>
                                            </div>
                                        </div>
                                    ))}
                                    <div
                                        onClick={() => navigate(`/products?search=${searchQuery}`)}
                                        style={{ padding: '10px 15px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', borderTop: '1px solid rgba(0,0,0,0.05)', cursor: 'pointer' }}
                                        onMouseEnter={e => e.target.style.color = 'var(--accent)'}
                                        onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                                    >
                                        See all results for "{searchQuery}"
                                    </div>
                                </div>
                            )}
                        </div>

                        {user ? (
                            <div style={{ position: 'relative' }}>
                                <div
                                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer',
                                        padding: '5px 10px',
                                        borderRadius: '30px',
                                        background: 'rgba(0,0,0,0.03)',
                                        border: '1px solid #ddd'
                                    }}
                                >
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        background: 'var(--accent)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold',
                                        fontSize: '0.9rem'
                                    }}>
                                        {user.username[0].toUpperCase()}
                                    </div>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</span>
                                </div>

                                {showProfileMenu && (
                                    <div className="glass-panel" style={{
                                        position: 'absolute',
                                        top: '120%',
                                        right: 0,
                                        width: '200px',
                                        borderRadius: '12px',
                                        padding: '10px 0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        zIndex: 1000
                                    }}>

                                        <div style={{ padding: '10px 20px', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signed in as</div>
                                            <div style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '0.85rem', wordBreak: 'break-all' }}>{user.email}</div>
                                        </div>

                                        <Link to="/profile" className="nav-item-hover" style={{ padding: '10px 20px', color: 'var(--text-primary)', display: 'block', transition: 'background 0.2s', fontSize: '0.9rem' }} onClick={() => setShowProfileMenu(false)}>
                                            👤 My Profile
                                        </Link>

                                        {user.role === 'customer' && (
                                            <Link to="/my-orders" className="nav-item-hover" style={{ padding: '10px 20px', color: 'var(--text-primary)', display: 'block', transition: 'background 0.2s', fontSize: '0.9rem' }} onClick={() => setShowProfileMenu(false)}>
                                                📦 My Orders
                                            </Link>
                                        )}

                                        <div onClick={handleLogout} className="nav-item-hover" style={{ padding: '10px 20px', color: 'var(--error)', cursor: 'pointer', transition: 'background 0.2s', borderTop: '1px solid #eee', marginTop: '5px', fontSize: '0.9rem' }}>
                                            🚪 Logout
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to="/login" style={{
                                background: 'var(--accent)',
                                color: '#fff',
                                padding: '8px 20px',
                                borderRadius: '20px',
                                fontWeight: '600',
                                fontSize: '0.9rem',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)'
                            }}>
                                Login
                            </Link>
                        )}

                        <div
                            onClick={() => setShowCartModal(true)}
                            className="cart-icon"
                            style={{ position: 'relative', color: 'var(--text-primary)', fontSize: '1.2rem', cursor: 'pointer' }}
                        >
                            🛒
                            {totalItems > 0 &&
                                <span style={{
                                    background: 'var(--accent)',
                                    color: '#fff',
                                    borderRadius: '50%',
                                    width: '18px',
                                    height: '18px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    border: '2px solid #fff'
                                }}>
                                    {totalItems}
                                </span>
                            }
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}

export default Navbar;
