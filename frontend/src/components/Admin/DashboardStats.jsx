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

const DashboardStats = ({ staffView = false }) => {
    const [stats, setStats] = useState({
        total_orders: 0,
        total_products: 0,
        total_users: 0,
        total_revenue: 0
    });
    const [revenueData, setRevenueData] = useState([]);
    const [loadingGraph, setLoadingGraph] = useState(true);

    useEffect(() => {
        const statsUrl = staffView ? '/api/staff/stats' : '/api/admin/stats';
        const graphUrl = staffView ? '/api/staff/revenue-data' : '/api/admin/revenue-data';

        fetch(statsUrl)
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error('Error fetching stats:', err));

        fetch(graphUrl)
            .then(res => res.json())
            .then(data => {
                setRevenueData(data);
                setLoadingGraph(false);
            })
            .catch(err => {
                console.error('Error fetching graph data:', err);
                setLoadingGraph(false);
            });
    }, [staffView]);

    const maxRevenue = Math.max(...revenueData.map(d => d.revenue), 1000);

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <StatCard
                    title="Products"
                    value={stats.total_products}
                    icon={Package}
                    color="33, 150, 243" // Blue
                />
                {!staffView && (
                    <StatCard
                        title="Total Users"
                        value={stats.total_users}
                        icon={Users}
                        color="156, 39, 176" // Purple
                    />
                )}
                <StatCard
                    title="Total Revenue"
                    value={`₹${stats.total_revenue.toLocaleString()}`}
                    icon={DollarSign}
                    color="76, 175, 80" // Green
                />
            </div>

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '20px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ background: 'rgba(37, 99, 235, 0.2)', padding: '8px', borderRadius: '10px', color: '#3b82f6' }}>
                                <ShoppingCart size={20} />
                            </div>
                            Revenue Trends
                        </h3>
                        <p style={{ margin: '8px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>Sales activity for the past 7 days</p>
                    </div>

                    <div style={{ display: 'flex', gap: '24px' }}>
                        <div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Weekly Total</p>
                            <h4 style={{ margin: '4px 0 0 0', fontSize: '1.1rem', color: '#4ade80' }}>
                                ₹{revenueData.reduce((acc, curr) => acc + curr.revenue, 0).toLocaleString()}
                            </h4>
                        </div>
                        <div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg. Daily</p>
                            <h4 style={{ margin: '4px 0 0 0', fontSize: '1.1rem', color: 'white' }}>
                                ₹{Math.round(revenueData.reduce((acc, curr) => acc + curr.revenue, 0) / 7).toLocaleString()}
                            </h4>
                        </div>
                    </div>
                </div>

                {loadingGraph ? (
                    <div style={{ height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                        <div className="loader" style={{ width: '24px', height: '24px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                        <span style={{ marginLeft: '12px' }}>Analyzing Trend Data...</span>
                    </div>
                ) : (
                    <div style={{ display: 'flex', height: '320px', gap: '15px' }}>
                        {/* Y-Axis Labels */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: '40px', color: '#64748b', fontSize: '0.7rem', textAlign: 'right', minWidth: '45px', fontWeight: '500' }}>
                            <span>₹{(maxRevenue).toLocaleString()}</span>
                            <span>₹{(maxRevenue * 0.75).toLocaleString()}</span>
                            <span>₹{(maxRevenue * 0.5).toLocaleString()}</span>
                            <span>₹{(maxRevenue * 0.25).toLocaleString()}</span>
                            <span>0</span>
                        </div>

                        {/* Chart Area */}
                        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'flex-end', gap: '3%', paddingBottom: '40px' }}>
                            {/* Grid Lines */}
                            <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 'calc(100% - 40px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                                {[0, 1, 2, 3, 4].map(i => (
                                    <div key={i} style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.05)' }}></div>
                                ))}
                            </div>

                            {revenueData.map((day, idx) => {
                                const barHeight = Math.max((day.revenue / maxRevenue) * 100, 1.5);
                                const isPositive = day.revenue > 0;

                                return (
                                    <div key={idx} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                                        {/* Premium Tooltip */}
                                        <div className="graph-tooltip" style={{
                                            position: 'absolute', bottom: `${barHeight + 6}%`, left: '50%', transform: 'translateX(-50%) translateY(10px)',
                                            background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '10px 14px', borderRadius: '12px',
                                            fontSize: '0.8rem', pointerEvents: 'none', opacity: 0, transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)', minWidth: '100px'
                                        }}>
                                            <div style={{ color: '#94a3b8', fontSize: '0.65rem', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase' }}>{day.date}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }}></div>
                                                <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>₹{day.revenue.toLocaleString()}</span>
                                            </div>
                                        </div>

                                        {/* Modern Bar */}
                                        <div
                                            className="chart-bar"
                                            style={{
                                                width: '100%',
                                                height: `${barHeight}%`,
                                                background: isPositive
                                                    ? 'linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)'
                                                    : 'rgba(255,255,255,0.03)',
                                                borderRadius: '10px 10px 4px 4px',
                                                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                boxShadow: isPositive ? '0 4px 15px rgba(37, 99, 235, 0.25)' : 'none',
                                                border: isPositive ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent'
                                            }}
                                        >
                                            {isPositive && (
                                                <div style={{
                                                    position: 'absolute', top: 0, left: 0, right: 0, height: '30%',
                                                    background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 100%)',
                                                    borderRadius: '10px 10px 0 0'
                                                }}></div>
                                            )}
                                        </div>

                                        {/* Date Label */}
                                        <div style={{ position: 'absolute', bottom: '-28px', fontSize: '0.75rem', color: isPositive ? 'white' : '#64748b', fontWeight: isPositive ? '600' : '400' }}>
                                            {day.date}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes spin { to { transform: rotate(360deg); } }
                .chart-bar:hover { 
                    transform: scaleY(1.02);
                    filter: brightness(1.2);
                    box-shadow: 0 10px 25px rgba(37, 99, 235, 0.4) !important;
                }
                .chart-bar:hover + .graph-tooltip { 
                    opacity: 1 !important; 
                    transform: translateX(-50%) translateY(0) !important;
                }
                .graph-tooltip { z-index: 100; }
                div:hover > .graph-tooltip { opacity: 1 !important; transform: translateX(-50%) translateY(0) !important; }
            `}} />
        </div>
    );
};

export default DashboardStats;
