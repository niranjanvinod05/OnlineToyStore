import React, { useState, useEffect } from 'react';
import { Truck, UserCheck, Package, Clock, CheckCircle2, AlertCircle, Search, Filter } from 'lucide-react';

const DeliveryManagement = ({ staffView = false }) => {
    const [orders, setOrders] = useState([]);
    const [couriers, setCouriers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [timeRange, setTimeRange] = useState('all');

    const fetchOrders = () => {
        const url = staffView ? '/api/staff/orders' : '/api/admin/orders';
        fetch(url)
            .then(res => res.json())
            .then(data => {
                setOrders(data);
                setLoading(false);
            })
            .catch(err => console.error('Error fetching orders:', err));
    };

    const fetchCouriers = () => {
        const url = staffView ? '/api/staff/couriers' : '/api/admin/couriers';
        fetch(url)
            .then(res => res.json())
            .then(data => setCouriers(data))
            .catch(err => console.error('Error fetching couriers:', err));
    };

    useEffect(() => {
        fetchOrders();
        fetchCouriers();
    }, [staffView]);

    const handleUpdateStatus = (orderId, newStatus) => {
        const url = staffView ? '/api/staff/update_status' : '/api/admin/update_status';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, status: newStatus })
        }).then(res => {
            if (res.ok) fetchOrders();
            else alert('Failed to update status');
        });
    };

    const handleAssign = (orderId, courierId) => {
        const url = staffView ? '/api/staff/assign_courier' : '/api/admin/assign_courier';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, courier_id: courierId })
        }).then(res => {
            if (res.ok) fetchOrders();
            else alert('Failed to assign courier');
        });
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Paid': return { bg: 'rgba(3, 218, 198, 0.1)', color: '#03dac6', icon: UserCheck };
            case 'Processing': return { bg: 'rgba(156, 39, 176, 0.1)', color: '#9c27b0', icon: Clock };
            case 'Shipped': return { bg: 'rgba(255, 152, 0, 0.1)', color: '#ff9800', icon: Truck };
            case 'Out for Delivery': return { bg: 'rgba(33, 150, 243, 0.1)', color: '#2196f3', icon: Truck };
            case 'Delivered': return { bg: 'rgba(76, 175, 80, 0.1)', color: '#4caf50', icon: CheckCircle2 };
            case 'Pending': return { bg: 'rgba(255, 235, yellow, 0.1)', color: '#fdd835', icon: Clock };
            default: return { bg: 'rgba(255, 255, 255, 0.05)', color: '#fff', icon: Package };
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesFilter = filter === 'All' || order.status === filter;
        const matchesSearch = order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.id.toString().includes(searchTerm);

        // Time range filtering
        const itemDate = new Date(order.created_at);
        const now = new Date();
        let matchesTime = true;

        if (timeRange === 'today') {
            matchesTime = itemDate.toDateString() === now.toDateString();
        } else if (timeRange === 'week') {
            const lastWeek = new Date();
            lastWeek.setDate(now.getDate() - 7);
            matchesTime = itemDate >= lastWeek;
        } else if (timeRange === 'month') {
            matchesTime = itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
        } else if (timeRange === 'year') {
            matchesTime = itemDate.getFullYear() === now.getFullYear();
        }

        return matchesFilter && matchesSearch && matchesTime;
    }).sort((a, b) => b.id - a.id);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Delivery Data...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                {[
                    { label: 'Pending Assignments', count: orders.filter(o => !o.courier && o.status !== 'Delivered' && o.status !== 'Cancelled').length, color: '#ff9800' },
                    { label: 'In Transit', count: orders.filter(o => o.status === 'Shipped' || o.status === 'Out for Delivery').length, color: '#2196f3' },
                    { label: 'Delivered Today', count: orders.filter(o => o.status === 'Delivered' && new Date(o.created_at).toDateString() === new Date().toDateString()).length, color: '#4caf50' },
                    { label: 'Paid Orders', count: orders.filter(o => ['Paid', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'].includes(o.status)).length, color: '#03dac6' }
                ].map((stat, i) => (
                    <div key={i} className="glass-panel" style={{ padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: stat.color }}>{stat.count}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
                    </div>
                ))}
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>Delivery Status Monitor</h3>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search order or customer..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ padding: '8px 10px 8px 30px', borderRadius: '20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', width: '250px' }}
                            />
                        </div>
                        <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                            style={{
                                padding: '8px 15px',
                                borderRadius: '20px',
                                background: 'rgba(255,255,255,0.05)',
                                color: 'white',
                                border: '1px solid rgba(255,255,255,0.1)',
                                fontSize: '0.85rem'
                            }}
                        >
                            <option value="all">All Records</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="year">This Year</option>
                        </select>
                        <select
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                            style={{ padding: '8px 15px', borderRadius: '20px', background: 'var(--bg-secondary)', border: '1px solid var(--accent)' }}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Paid">Paid</option>
                            <option value="Processing">Processing</option>
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                        </select>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '12px' }}>Order ID</th>
                                <th style={{ padding: '12px' }}>Customer Info</th>
                                <th style={{ padding: '12px' }}>Delivery Status</th>
                                <th style={{ padding: '12px' }}>Assigned Courier</th>
                                <th style={{ padding: '12px' }}>Update Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => {
                                const statusStyle = getStatusStyle(order.status);
                                const StatusIcon = statusStyle.icon;

                                return (
                                    <tr key={order.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }} className="nav-item-hover">
                                        <td style={{ padding: '12px' }}>
                                            <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>#{order.id}</span>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: '600' }}>{order.customer_name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{order.customer_email}</div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '4px 12px',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                background: statusStyle.bg,
                                                color: statusStyle.color,
                                                border: `1px solid ${statusStyle.color}44`
                                            }}>
                                                <StatusIcon size={14} />
                                                {order.status}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <select
                                                value={order.courier_id || ''}
                                                onChange={(e) => handleAssign(order.id, e.target.value)}
                                                disabled={order.status === 'Cancelled'}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: order.courier ? '1px solid rgba(255,255,255,0.1)' : '1px solid var(--accent)',
                                                    color: 'var(--text-primary)',
                                                    width: '100%',
                                                    maxWidth: '150px',
                                                    opacity: order.status === 'Cancelled' ? 0.5 : 1,
                                                    cursor: order.status === 'Cancelled' ? 'not-allowed' : 'pointer'
                                                }}
                                            >
                                                <option value="" disabled>{order.courier || "Assign Courier"}</option>
                                                {couriers.map(c => (
                                                    <option key={c.id} value={c.id}>{c.username}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                                disabled={order.status === 'Cancelled'}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    color: 'var(--text-primary)',
                                                    opacity: order.status === 'Cancelled' ? 0.5 : 1,
                                                    cursor: order.status === 'Cancelled' ? 'not-allowed' : 'pointer'
                                                }}
                                            >
                                                <option value="Paid" disabled={order.status !== 'Paid'}>Paid</option>
                                                <option value="Processing">Processing</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Out for Delivery">Out for Delivery</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredOrders.length === 0 && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            No orders matching current filters.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryManagement;
