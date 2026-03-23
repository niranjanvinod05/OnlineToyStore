import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                login(data.user);
                showNotification('Welcome back!', 'success');
                // Redirect based on role
                if (data.user.role === 'admin') navigate('/admin');
                else if (data.user.role === 'staff') navigate('/staff');
                else if (data.user.role === 'courier') navigate('/courier');
                else navigate('/');
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Network error. Check if backend is running.');
        }
    };

    return (
        <div className="container" style={{ maxWidth: '400px', padding: '6rem 1rem', display: 'flex', justifyContent: 'center' }}>
            <div className="glass-panel" style={{
                padding: '2.5rem',
                borderRadius: '24px',
                width: '100%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.05)'
            }}>
                <h2 className="section-title" style={{ marginTop: 0, fontSize: '2rem', textAlign: 'center' }}>Login</h2>
                {error && <div style={{ color: 'var(--error)', marginBottom: '1.2rem', textAlign: 'center', background: 'rgba(220, 53, 69, 0.05)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Email Address</label>
                        <input
                            type="email"
                            placeholder="your@email.com"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            required
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: '2px solid #eee',
                                background: '#fff',
                                color: 'var(--text-primary)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                            onBlur={(e) => e.target.style.borderColor = '#eee'}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: '2px solid #eee',
                                background: '#fff',
                                color: 'var(--text-primary)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                            onBlur={(e) => e.target.style.borderColor = '#eee'}
                        />
                    </div>

                    <button type="submit" className="btn-buy" style={{ padding: '15px', fontSize: '1.1rem', marginTop: '10px', boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)' }}>Login</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 'bold', textDecoration: 'underline' }}>Register</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
