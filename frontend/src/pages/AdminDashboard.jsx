import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { Upload } from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import DashboardStats from '../components/Admin/DashboardStats';
import CustomerList from '../components/Admin/CustomerList';
import CourierList from '../components/Admin/CourierList';
import CategoryList from '../components/Admin/CategoryList';
import DeliveryManagement from '../components/Admin/DeliveryManagement';
import ReportList from '../components/Admin/ReportList';
import LoginHistoryList from '../components/Admin/LoginHistoryList';
import PaymentHistory from '../components/Admin/PaymentHistory';
import NotificationCenter from '../components/Admin/NotificationCenter';
import VendorList from '../components/Admin/VendorList';
import PurchaseList from '../components/Admin/PurchaseList';

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [products, setProducts] = useState([]);
    const [couriers, setCouriers] = useState([]);
    const [categories, setCategories] = useState([]); // Added for Product Add/Edit

    const [editingProduct, setEditingProduct] = useState(null);
    const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'Construction', image_url: '', stock: 0, description: '' });
    const [newStaff, setNewStaff] = useState({ username: '', email: '', password: '', role: 'staff' });
    const [profileData, setProfileData] = useState({ username: '', email: '', password: '' });
    const [uploading, setUploading] = useState(false);

    const { user, logout } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }

        fetchData();
    }, [user, navigate]);

    // Added Logic to fetch categories for the dropdown
    useEffect(() => {
        fetch('/api/admin/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(() => { });
    }, []);

    const fetchData = () => {
        fetch('/api/admin/couriers').then(res => res.json()).then(data => setCouriers(data));
        fetch('/api/products').then(res => res.json()).then(data => setProducts(data));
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

    const handleCancelEdit = () => {
        setEditingProduct(null);
        setNewProduct({ name: '', price: '', category: 'Construction', image_url: '', stock: 0, description: '' });
    };

    const handleDeleteProduct = (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            fetch(`/api/products/${id}`, { method: 'DELETE' }).then(res => {
                if (res.ok) {
                    fetchData();
                }
            });
        }
    };

    const handleAddStaff = (e) => {
        e.preventDefault();
        fetch('/api/admin/staff', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStaff)
        }).then(async res => {
            const data = await res.json();
            if (res.ok) {
                showNotification(`Staff (${newStaff.role}) Created Successfully!`);
                setNewStaff({ username: '', email: '', password: '', role: 'admin' });
                fetchData();
            } else {
                showNotification(data.error || 'Failed to create staff', 'error');
            }
        });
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
                // Optionally update context user here if needed, but for now just show success
                // In a real app we'd refresh the auth token or context
            } else {
                showNotification(data.error || 'Failed to update profile', 'error');
            }
        });
    };

    // --- Render Content Based on Active Tab ---
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <DashboardStats staffView={user?.username !== 'admin'} />;
            case 'staff':
                return (
                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', textAlign: 'center' }}>Add New Staff Member</h3>
                            <form onSubmit={handleAddStaff} style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)' }}>Role</label>
                                    <select
                                        value={newStaff.role}
                                        onChange={e => setNewStaff({ ...newStaff, role: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                    >
                                        <option value="staff">Staff</option>
                                    </select>
                                </div>

                                <input
                                    type="text"
                                    placeholder="Username"
                                    required
                                    value={newStaff.username}
                                    onChange={e => setNewStaff({ ...newStaff, username: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />

                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    required
                                    value={newStaff.email}
                                    onChange={e => setNewStaff({ ...newStaff, email: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />

                                <input
                                    type="password"
                                    placeholder="Password"
                                    required
                                    value={newStaff.password}
                                    onChange={e => setNewStaff({ ...newStaff, password: e.target.value })}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                />

                                <button type="submit" className="btn-buy" style={{ marginTop: '1rem' }}>Create Staff Account</button>
                            </form>
                        </div>
                    </div>
                );
            case 'profile':
                return (
                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{
                                    width: '80px', height: '80px', background: 'var(--accent)', color: 'white',
                                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 1rem'
                                }}>
                                    {user?.username?.charAt(0).toUpperCase()}
                                </div>
                                <h3 style={{ margin: 0 }}>{user && user.username === 'admin' ? 'My Profile' : 'Staff profile'}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '5px 0 0' }}>{user?.role?.toUpperCase()}</p>
                            </div>

                            <form onSubmit={handleUpdateProfile} style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)' }}>Username</label>
                                    <input
                                        type="text"
                                        required
                                        value={profileData.username}
                                        onChange={e => setProfileData({ ...profileData, username: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)' }}>Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        value={profileData.email}
                                        onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)' }}>New Password <span style={{ fontSize: '0.8rem' }}>(Leave blank to keep current)</span></label>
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
            case 'deliveries':
                return <DeliveryManagement />;
            case 'products':
                return (
                    <div style={{ display: 'grid', gap: '2rem' }}>
                        {/* Add/Edit Product Form */}
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0 }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                                {editingProduct && (
                                    <button onClick={handleCancelEdit} style={{ background: 'var(--text-secondary)', color: '#000', padding: '5px 10px', borderRadius: '4px', fontSize: '0.85rem' }}>
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                            <form onSubmit={handleSaveProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div style={{ display: 'grid', gap: '5px' }}>
                                    <input
                                        type="text"
                                        placeholder="Product Name"
                                        required
                                        value={newProduct.name}
                                        onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                                        style={{ border: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.1)' }}
                                    />
                                    {products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name && (
                                        <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '600' }}>
                                            * Product name already exists
                                        </span>
                                    )}
                                </div>
                                <input type="number" placeholder="Price (₹)" required value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} />
                                <select value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                                    <option value="Construction">Construction</option>
                                    <option value="Dolls">Dolls</option>
                                    {categories.length > 0 ? (
                                        categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)
                                    ) : (
                                        // Fallback default categories if no DB categories
                                        ['Vehicles', 'Board Games', 'Outdoor', 'Soft Toys', 'Card Games', 'Arts', 'Action', 'Games'].map(c => <option key={c} value={c}>{c}</option>)
                                    )}
                                </select>
                                <input type="number" placeholder="Stock" required value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                                <textarea
                                    placeholder="Product Description"
                                    style={{ gridColumn: '1 / -1', minHeight: '80px', resize: 'vertical', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)' }}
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

                                {/* Image Preview */}
                                {newProduct.image_url && (
                                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Image Preview:</p>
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
                                        gridColumn: '1 / -1',
                                        background: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? '#555' : '',
                                        cursor: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? 'not-allowed' : 'pointer',
                                        opacity: products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name ? 0.6 : 1
                                    }}
                                    disabled={products.some(p => p.name.toLowerCase() === newProduct.name.toLowerCase() && (!editingProduct || p.id !== editingProduct.id)) && newProduct.name}
                                >
                                    {editingProduct ? 'Update Product' : 'Add Product'}
                                </button>
                            </form>
                        </div>

                        {/* Product List */}
                        <div className="glass-panel" style={{ padding: '1rem', borderRadius: '12px' }}>
                            <h3>Existing Products</h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                                            <th style={{ padding: '10px' }}>Image</th>
                                            <th style={{ padding: '10px' }}>Name</th>
                                            <th style={{ padding: '10px' }}>Category</th>
                                            <th style={{ padding: '10px' }}>Price</th>
                                            <th style={{ padding: '10px' }}>Stock</th>
                                            <th style={{ padding: '10px' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map(p => (
                                            <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <td style={{ padding: '10px' }}>
                                                    <div style={{ width: '50px', height: '50px', borderRadius: '4px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {p.image_url ? (
                                                            <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : (
                                                            <span style={{ fontSize: '1.5rem' }}>🧸</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '10px' }}>{p.name}</td>
                                                <td style={{ padding: '10px' }}>{p.category}</td>
                                                <td style={{ padding: '10px' }}>₹{p.price.toLocaleString()}</td>
                                                <td style={{ padding: '10px' }}>{p.stock}</td>
                                                <td style={{ padding: '10px' }}>
                                                    <button onClick={() => handleEditClick(p)} style={{ color: 'var(--accent)', background: 'none', border: '1px solid var(--accent)', padding: '5px 10px', borderRadius: '4px', marginRight: '10px' }}>Edit</button>
                                                    <button onClick={() => handleDeleteProduct(p.id)} style={{ color: 'var(--error)', background: 'none', border: '1px solid var(--error)', padding: '5px 10px', borderRadius: '4px' }}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            case 'customers':
                return <CustomerList />;
            case 'couriers':
                return <CourierList />;
            case 'vendors':
                return <VendorList />;
            case 'purchases':
                return <PurchaseList />;
            case 'categories':
                return <CategoryList />;
            case 'reports':
                return <ReportList />;
            case 'login-history':
                return <LoginHistoryList />;
            case 'notifications':
                return <NotificationCenter />;
            case 'payments':
                return <PaymentHistory />;
            default:
                return <DashboardStats />;
        }
    };

    return (
        <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh', color: 'var(--text-primary)' }}>
            <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} user={user} />

            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
                        {activeTab.replace('-', ' ')}
                    </h2>
                </header>

                {renderContent()}
            </div>
        </div>
    );
}

export default AdminDashboard;
