import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { MapPin, Phone, Package, Truck, CheckCircle } from 'lucide-react';

function CourierDashboard() {
    const [orders, setOrders] = useState([]);
    const { user } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'courier') {
            navigate('/login');
            return;
        }

        fetch(`/api/courier/orders/${user.id}`).then(res => res.json()).then(data => setOrders(data));
    }, [user, navigate]);

    const updateStatus = (orderId, status) => {
        fetch('/api/courier/update_status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, status: status })
        }).then(res => {
            if (res.ok) {
                showNotification(`Order #${orderId} marked as ${status}`);
                // Refresh
                fetch(`/api/courier/orders/${user.id}`).then(res => res.json()).then(data => setOrders(data));
            }
        });
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h2 className="section-title">Courier Dashboard</h2>
            <p>Welcome, {user?.username}!</p>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {orders.length === 0 && <p>No active deliveries assigned.</p>}

                {orders.map(order => (
                    <div key={order.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', borderLeft: '5px solid var(--accent)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                    <h3 style={{ margin: 0 }}>Order #{order.id}</h3>
                                    <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', color: 'var(--text-secondary)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </span>
                                </div>

                                <p style={{ color: 'var(--text-primary)', fontWeight: '600', marginBottom: '12px' }}>
                                    Customer: {order.customer_name}
                                </p>

                                {/* Detailed Address Block */}
                                <div style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    marginBottom: '15px'
                                }}>
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                                        <MapPin size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
                                        <div style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>
                                            <div style={{ fontWeight: '500' }}>{order.shipping_address}</div>
                                            {(order.locality || order.landmark) && (
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                    {order.locality}{order.landmark ? `, near ${order.landmark}` : ''}
                                                </div>
                                            )}
                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                {order.city}, {order.state} - {order.zip_code}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <Phone size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
                                        <div style={{ fontSize: '0.85rem' }}>
                                            {order.phone} {order.alt_phone ? ` / ${order.alt_phone}` : ''}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ marginTop: '10px', fontSize: '0.9rem' }}>
                                    <strong>Items:</strong>
                                    {order.items.map((item, idx) => (
                                        <div key={idx} style={{ color: 'var(--text-secondary)', marginLeft: '10px' }}>
                                            • {item.product_name} (x{item.quantity})
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontWeight: 'bold' }}>Current Status: {order.status}</p>
                                {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                        <button
                                            onClick={() => updateStatus(order.id, 'Shipped')}
                                            style={{ padding: '8px 12px', background: '#ffa500', color: 'white', borderRadius: '4px' }}
                                        >
                                            Mark Shipped
                                        </button>
                                        <button
                                            onClick={() => updateStatus(order.id, 'Delivered')}
                                            style={{ padding: '8px 12px', background: 'green', color: 'white', borderRadius: '4px' }}
                                        >
                                            Mark Delivered
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default CourierDashboard;
