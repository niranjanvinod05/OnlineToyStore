import React, { useState, useEffect } from 'react';
import { Bell, Check } from 'lucide-react';

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = () => {
        fetch('/api/notifications')
            .then(res => res.json())
            .then(data => setNotifications(data));
    };

    useEffect(() => {
        fetchNotifications();

        // Polling for demo purposes
        const interval = setInterval(fetchNotifications, 10000);
        return () => clearInterval(interval);
    }, []);

    const markAsRead = (id) => {
        // In a real app, send API request. Here just optimistic update.
        // fetch(`/api/notifications/${id}/read`, { method: 'POST' })
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Notifications</h3>
                    <button onClick={fetchNotifications} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>Refresh</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {notifications.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No notifications</p>}
                    {notifications.map(n => (
                        <div key={n.id} style={{
                            display: 'flex',
                            alignItems: 'start',
                            gap: '1rem',
                            padding: '1rem',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.05)',
                            borderLeft: `4px solid ${n.type === 'error' ? 'var(--error)' : 'var(--accent)'}`
                        }}>
                            <Bell size={20} color={n.type === 'error' ? 'var(--error)' : 'var(--accent)'} />
                            <div style={{ flex: 1 }}>
                                <p style={{ margin: '0 0 5px 0' }}>{n.message}</p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    {new Date(n.created_at).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NotificationCenter;
