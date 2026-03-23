import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import StaffSidebar from '../components/StaffSidebar';
import { Upload } from 'lucide-react';

// Specialized Staff components
import DashboardStats from '../components/Staff/DashboardStats';
import CustomerList from '../components/Staff/CustomerList';
import CategoryList from '../components/Staff/CategoryList';
import ReportList from '../components/Staff/ReportList';
import LoginHistoryList from '../components/Staff/LoginHistoryList';
import PaymentHistory from '../components/Staff/PaymentHistory';
import NotificationCenter from '../components/Staff/NotificationCenter';
import VendorList from '../components/Staff/VendorList';
import PurchaseList from '../components/Staff/PurchaseList';
import CourierList from '../components/Staff/CourierList';

// Still using some shared components if no specialized staff version exists
import DeliveryManagement from '../components/Admin/DeliveryManagement';




function StaffPanelPage() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [products, setProducts] = useState([]);
    const [couriers, setCouriers] = useState([]);
    const [categories, setCategories] = useState([]);

    const [editingProduct, setEditingProduct] = useState(null);
    const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'Construction', image_url: '', stock: 0, description: '' });
    const [profileData, setProfileData] = useState({ username: '', email: '', password: '' });
    const [uploading, setUploading] = useState(false);

    const { user, logout } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'staff') {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = () => {
        // Use the new /api/staff endpoints
        fetch('/api/staff/couriers').then(res => res.json()).then(data => setCouriers(data));
        fetch('/api/staff/categories').then(res => res.json()).then(data => setCategories(data));
        fetch('/api/products').then(res => res.json()).then(data => setProducts(data));
    };

    // Populate profile data when user is available or tab changes
    useEffect(() => {
        if (user) {
            setProfileData({
                username: user.username,
                email: user.email,
                password: ''
            });
        }
    }, [user, activeTab]);

    const handleUpdateProfile = (e) => {
        e.preventDefault();
        fetch(`/api/users/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileData)
        }).then(async res => {
            const data = await res.json();
            if (res.ok) {
                showNotification('Profile Updated Successfully!');
            } else {
                showNotification(data.error || 'Failed to update profile', 'error');
            }
        });
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSaveProduct = (e) => {
        e.preventDefault();
        const method = editingProduct ? 'PUT' : 'POST';
        const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';

        fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProduct)
        }).then(async res => {
            if (res.ok) {
                showNotification(editingProduct ? 'Product Updated Successfully!' : 'Product Added Successfully!');
                setNewProduct({ name: '', price: '', category: 'Construction', image_url: '', stock: 0, description: '' });
                setEditingProduct(null);
                fetchData();
            } else {
                const data = await res.json();
                showNotification(data.error || 'Failed to save product', 'error');
            }
        });
    };

    const handleEditClick = (product) => {
        setEditingProduct(product);
        setNewProduct(product);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteProduct = (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            fetch(`/api/products/${id}`, { method: 'DELETE' }).then(res => {
                if (res.ok) fetchData();
            });
        }
    };

    const handleCancelEdit = () => {
        setEditingProduct(null);
        setNewProduct({ name: '', price: '', category: 'Construction', image_url: '', stock: 0, description: '' });
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        fetch('/api/upload', {
            method: 'POST',
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.image_url) {
                    setNewProduct(prev => ({ ...prev, image_url: data.image_url }));
                    showNotification('Image uploaded successfully!');
                } else {
                    showNotification(data.error || 'Upload failed', 'error');
                }
            })
            .catch(err => {
                console.error('Upload error:', err);
                showNotification('Failed to upload image', 'error');
            })
            .finally(() => setUploading(false));
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <DashboardStats staffView={true} />;
            case 'products': return (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px', background: '#fff' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>{editingProduct ? 'Update Product' : 'Add To Inventory'}</h3>
                            {editingProduct && (
                                <button onClick={handleCancelEdit} style={{ background: '#95a5a6', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}>
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                        <form onSubmit={handleSaveProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ display: 'grid', gap: '5px' }}>
                                <input
                                    type="text"
                                    placeholder="Name"
                                    required
                                    value={newProduct.name}
                                    onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                                    style={{ border: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? '1px solid #ef4444' : '1px solid #ddd' }}
                                />
                                {products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name && (
                                    <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '600' }}>
                                        * Product name already exists
                                    </span>
                                )}
                            </div>
                            <input type="number" placeholder="Price (₹)" required value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} />
                            <select value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                            <input type="number" placeholder="Stock" required value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />

                            <textarea
                                placeholder="Product Description"
                                style={{ gridColumn: '1 / -1', minHeight: '80px', resize: 'vertical', padding: '10px', borderRadius: '8px', background: '#f8f9f9', border: '1px solid #ddd' }}
                                value={newProduct.description || ''}
                                onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                            />

                            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    placeholder="Image URL"
                                    style={{ flex: 1 }}
                                    value={newProduct.image_url}
                                    onChange={e => setNewProduct({ ...newProduct, image_url: e.target.value })}
                                />
                                <label className="btn-buy" style={{
                                    width: 'auto',
                                    padding: '10px 20px',
                                    fontSize: '0.9rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: uploading ? 'not-allowed' : 'pointer',
                                    whiteSpace: 'nowrap',
                                    opacity: uploading ? 0.7 : 1
                                }}>
                                    <Upload size={18} />
                                    {uploading ? 'Uploading...' : 'Choose File'}
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        disabled={uploading}
                                    />
                                </label>
                            </div>

                            {newProduct.image_url && (
                                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10px', background: '#f8f9f9', borderRadius: '8px' }}>
                                    <p style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: '5px' }}>Image Preview:</p>
                                    <img
                                        src={newProduct.image_url}
                                        alt="Preview"
                                        style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', objectFit: 'contain' }}
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn-buy"
                                style={{
                                    gridColumn: 'span 2',
                                    background: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? '#ccc' : '',
                                    cursor: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? 'not-allowed' : 'pointer',
                                    pointerEvents: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? 'none' : 'auto'
                                }}
                                disabled={products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name}
                            >
                                {editingProduct ? 'Save Changes' : 'Add Product'}
                            </button>
                        </form>
                    </div>

                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px', background: '#fff' }}>
                        <h3>Existing Inventory</h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left', color: '#7f8c8d' }}>
                                        <th style={{ padding: '15px' }}>Image</th>
                                        <th style={{ padding: '15px' }}>Name</th>
                                        <th style={{ padding: '15px' }}>Price</th>
                                        <th style={{ padding: '15px' }}>Stock</th>
                                        <th style={{ padding: '15px' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ width: '50px', height: '50px', borderRadius: '8px', overflow: 'hidden', background: '#f8f9f9' }}>
                                                    {p.image_url ? (
                                                        <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🎁</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ padding: '15px', fontWeight: '600' }}>{p.name}</td>
                                            <td style={{ padding: '15px' }}>₹{p.price.toLocaleString()}</td>
                                            <td style={{ padding: '15px' }}>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.85rem',
                                                    background: p.stock > 0 ? '#e8f6ef' : '#fdeded',
                                                    color: p.stock > 0 ? '#27ae60' : '#e74c3c'
                                                }}>
                                                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ display: 'flex', gap: '10px' }}>
                                                    <button onClick={() => handleEditClick(p)} style={{ background: '#3498db', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                                                    <button onClick={() => handleDeleteProduct(p.id)} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            );
            case 'profile': return (
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', background: '#fff' }}>
                        <h3 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>Staff Profile Setting</h3>
                        <form onSubmit={handleUpdateProfile} style={{ display: 'grid', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Username</label>
                                <input
                                    type="text"
                                    required
                                    value={profileData.username}
                                    onChange={e => setProfileData({ ...profileData, username: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={profileData.email}
                                    onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>New Password <span style={{ fontSize: '0.8rem' }}>(Leave blank to keep current)</span></label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={profileData.password}
                                    onChange={e => setProfileData({ ...profileData, password: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />
                            </div>

                            <button type="submit" className="btn-buy" style={{ marginTop: '1rem' }}>Update Profile</button>
                        </form>
                    </div>
                </div>
            );
            case 'customers': return <CustomerList />;
            case 'couriers': return <CourierList />;
            case 'vendors': return <VendorList />;
            case 'purchases': return <PurchaseList />;
            case 'categories': return <CategoryList />;
            case 'deliveries': return <DeliveryManagement staffView={true} />;
            case 'reports': return <ReportList />;
            case 'login-history': return <LoginHistoryList />;
            case 'payments': return <PaymentHistory />;
            case 'notifications': return <NotificationCenter />;
            default: return <DashboardStats />;
        }
    };

    return (
        <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh', color: 'var(--text-primary)' }}>
            <StaffSidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} user={user} />
            <div style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
                <header style={{ marginBottom: '3rem' }}>
                    <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', borderLeft: '5px solid var(--accent)', paddingLeft: '15px' }}>
                        {activeTab.toUpperCase()}
                    </h1>
                </header>
                {renderContent()}
            </div>
        </div>
    );
}

export default StaffPanelPage;
