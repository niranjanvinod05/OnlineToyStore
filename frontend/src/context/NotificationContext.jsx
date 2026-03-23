import React, { createContext, useState, useContext, useCallback } from 'react';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const showNotification = useCallback((message, type = 'success') => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message, type }]);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 3000);
    }, []);

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}
            {/* Notification Portal */}
            <div style={{
                position: 'fixed',
                bottom: '2rem',
                right: '2rem',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.8rem',
                pointerEvents: 'none'
            }}>
                {notifications.map(n => (
                    <div
                        key={n.id}
                        style={{
                            minWidth: '280px',
                            background: n.type === 'error' ? 'var(--error)' : 'var(--success)',
                            color: 'white',
                            padding: '1rem 1.5rem',
                            borderRadius: '12px',
                            boxShadow: 'var(--shadow-lg)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            pointerEvents: 'auto',
                            animation: 'slideIn 0.3s ease-out forwards',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        <span style={{ fontWeight: '500' }}>{n.message}</span>
                        <button
                            onClick={() => removeNotification(n.id)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'white',
                                fontSize: '1.2rem',
                                cursor: 'pointer',
                                marginLeft: '1rem',
                                opacity: 0.8
                            }}
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
        </NotificationContext.Provider>
    );
};
