import React from 'react';
import {
    LayoutDashboard,
    Users,
    Truck,
    Tags,
    Package,
    FileText,
    History,
    CreditCard,
    Bell,
    LogOut,
    Building,
    ShoppingCart
} from 'lucide-react';

const StaffSidebarPanel = ({ activeTab, setActiveTab, onLogout, user }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'profile', label: 'Staff profile', icon: Users },
        { section: 'Management' },
        { id: 'customers', label: 'Customers', icon: Users },


        { id: 'categories', label: 'Categories', icon: Tags },
        { id: 'products', label: 'Products', icon: Package },
        { id: 'deliveries', label: 'Delivery', icon: Truck },
        { section: 'Reports' },
        { id: 'reports', label: 'Reports', icon: FileText },
        { id: 'login-history', label: 'Login History', icon: History },
        { id: 'payments', label: 'Payment History', icon: CreditCard },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    const panelTitle = 'STAFF PANEL';

    return (
        <div style={{
            width: '250px',
            background: 'var(--bg-secondary)',
            height: '100vh',
            position: 'sticky',
            top: 0,
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid rgba(255,255,255,0.1)',
            padding: '1rem'
        }}>
            <div style={{ marginBottom: '2rem', padding: '0 1rem' }}>
                <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>Toy Store</h2>
                <span style={{
                    fontSize: '0.7rem',
                    background: 'var(--accent)',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                }}>{panelTitle}</span>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
                {menuItems.map((item, index) => {
                    if (item.section) {
                        return (
                            <div key={index} style={{
                                padding: '1rem 1rem 0.5rem',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                color: 'var(--text-secondary)',
                                letterSpacing: '1px',
                                fontWeight: 'bold'
                            }}>
                                {item.section}
                            </div>
                        );
                    }

                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <div
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0.75rem 1rem',
                                margin: '0.25rem 0',
                                cursor: 'pointer',
                                borderRadius: '8px',
                                background: isActive ? 'var(--accent)' : 'transparent',
                                color: isActive ? 'white' : 'var(--text-secondary)',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Icon size={18} style={{ marginRight: '10px' }} />
                            <span style={{ fontWeight: isActive ? 'bold' : 'normal' }}>{item.label}</span>
                        </div>
                    );
                })}
            </div>

            <div
                onClick={onLogout}
                style={{
                    marginTop: 'auto',
                    padding: '1rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                    color: 'var(--error)',
                    display: 'flex',
                    alignItems: 'center'
                }}
            >
                <LogOut size={18} style={{ marginRight: '10px' }} />
                <span>Logout</span>
            </div>
        </div>
    );
};

export default StaffSidebarPanel;
