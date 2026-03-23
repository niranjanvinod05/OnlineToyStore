import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';

function Profile() {
    const { user, login } = useContext(AuthContext); // In some apps login might update context
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const [profileData, setProfileData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        setProfileData({
            username: user.username || '',
            email: user.email || '',
            password: '',
            confirmPassword: ''
        });
    }, [user, navigate]);

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (profileData.password && profileData.password !== profileData.confirmPassword) {
            showNotification('Passwords do not match', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/users/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: profileData.username,
                    email: profileData.email,
                    ...(profileData.password ? { password: profileData.password } : {})
                })
            });

            const data = await response.json();

            if (response.ok) {
                showNotification('Profile updated successfully!');
                // If the app uses a token-based system, we might need to refresh user data in context
                // For now, assume backend updates and we might need to re-login or refresh
                // Many auth systems update the user object in context if the response includes it.
                if (data.user) {
                    // Update context if login function supports it, or just reload
                    // In most simple implementations, we'd need a refreshUser function in AuthContext
                }
            } else {
                showNotification(data.error || 'Failed to update profile', 'error');
            }
        } catch (error) {
            console.error('Update error:', error);
            showNotification('An error occurred during update', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto', background: 'var(--bg-primary)', minHeight: 'calc(100vh - 80px)' }}>
            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '80px', height: '80px', background: 'var(--accent)', color: 'white',
                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 1rem'
                    }}>
                        {user.username?.charAt(0).toUpperCase()}
                    </div>
                    <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>My Profile</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>{user.role.toUpperCase()}</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Username</label>
                        <input
                            type="text"
                            name="username"
                            required
                            value={profileData.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            required
                            value={profileData.email}
                            onChange={handleChange}
                            placeholder="Enter email"
                        />
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                        <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            Change Password (leave blank to keep current)
                        </p>

                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <input
                                type="password"
                                name="password"
                                value={profileData.password}
                                onChange={handleChange}
                                placeholder="New Password"
                            />
                            <input
                                type="password"
                                name="confirmPassword"
                                value={profileData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm New Password"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-buy"
                        disabled={loading}
                        style={{ marginTop: '1rem', width: '100%', padding: '12px' }}
                    >
                        {loading ? 'Updating...' : 'Save Profile Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Profile;
