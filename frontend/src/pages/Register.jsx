import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';

function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const validate = () => {
        let tempErrors = {};
        if (!formData.username.trim()) tempErrors.username = "Username is required";

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email) {
            tempErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            tempErrors.email = "Invalid email format";
        }

        if (!formData.password) {
            tempErrors.password = "Password is required";
        } else if (formData.password.length < 6) {
            tempErrors.password = "Password must be at least 6 characters";
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, role: 'customer' }) // Default role
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Registration Successful! Please login.', 'success');
            navigate('/login');
        } else {
            showNotification(data.error || 'Registration failed', 'error');
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem 1rem' }}>
            <div className="glass-panel" style={{
                padding: '2.5rem',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '400px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.05)'
            }}>
                <h2 className="section-title" style={{ margin: '0 0 2rem 0', textAlign: 'center' }}>Create Account</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>

                    <div>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Username</label>
                        <input
                            type="text"
                            placeholder="Pick a name"
                            value={formData.username}
                            onChange={(e) => {
                                setFormData({ ...formData, username: e.target.value });
                                if (errors.username) setErrors({ ...errors, username: null });
                            }}
                            className="form-input"
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: `2px solid ${errors.username ? 'var(--error)' : '#eee'}`,
                                background: '#fff',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => !errors.username && (e.target.style.borderColor = 'var(--accent)')}
                            onBlur={(e) => !errors.username && (e.target.style.borderColor = '#eee')}
                        />
                        {errors.username && <span style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>{errors.username}</span>}
                    </div>

                    <div>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Email Address</label>
                        <input
                            type="email"
                            placeholder="your@email.com"
                            value={formData.email}
                            onChange={(e) => {
                                setFormData({ ...formData, email: e.target.value });
                                if (errors.email) setErrors({ ...errors, email: null });
                            }}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: `2px solid ${errors.email ? 'var(--error)' : '#eee'}`,
                                background: '#fff',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => !errors.email && (e.target.style.borderColor = 'var(--accent)')}
                            onBlur={(e) => !errors.email && (e.target.style.borderColor = '#eee')}
                        />
                        {errors.email && <span style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>{errors.email}</span>}
                    </div>

                    <div>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Password</label>
                        <input
                            type="password"
                            placeholder="At least 6 characters"
                            value={formData.password}
                            onChange={(e) => {
                                setFormData({ ...formData, password: e.target.value });
                                if (errors.password) setErrors({ ...errors, password: null });
                            }}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: `2px solid ${errors.password ? 'var(--error)' : '#eee'}`,
                                background: '#fff',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => !errors.password && (e.target.style.borderColor = 'var(--accent)')}
                            onBlur={(e) => !errors.password && (e.target.style.borderColor = '#eee')}
                        />
                        {errors.password && <span style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>{errors.password}</span>}
                    </div>

                    <button type="submit" className="btn-buy" style={{ marginTop: '1rem', padding: '15px', fontSize: '1.1rem', boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)' }}>Create Account</button>

                    <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 'bold', textDecoration: 'underline' }}>Login</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;
