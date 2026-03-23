import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, Users, DollarSign } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
            background: `rgba(${color}, 0.2)`,
            padding: '12px',
            borderRadius: '10px',
            color: `rgb(${color})`
        }}>
            <Icon size={24} />
        </div>
        <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{title}</p>
            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.5rem' }}>{value}</h3>
        </div>
    </div>
);

const DashboardStats = () => {
    const [stats, setStats] = useState({
        total_orders: 0,
        total_products: 0,
        total_users: 0,
        total_revenue: 0
    });

    useEffect(() => {
        fetch('/api/staff/stats')
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error('Error fetching stats:', err));
    }, []);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <StatCard
                title="Products"
                value={stats.total_products}
                icon={Package}
                color="33, 150, 243" // Blue
            />
            <StatCard
                title="Total Users"
                value={stats.total_users}
                icon={Users}
                color="156, 39, 176" // Purple
            />
            <StatCard
                title="Total Revenue"
                value={`₹${stats.total_revenue.toLocaleString()}`}
                icon={DollarSign}
                color="76, 175, 80" // Green
            />
        </div>
    );
};

export default DashboardStats;
