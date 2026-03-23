import React, { useState, useEffect } from 'react';

const CustomerList = ({ staffView = false }) => {
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        const url = staffView ? '/api/staff/customers' : '/api/admin/customers';
        fetch(url)
            .then(res => res.json())
            .then(data => setCustomers(data));
    }, [staffView]);

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <h3>Registered Customers</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <thead>
                    <tr style={{ background: 'var(--bg-secondary)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                        <th style={{ padding: '10px' }}>ID</th>
                        <th style={{ padding: '10px' }}>Username</th>
                        <th style={{ padding: '10px' }}>Email</th>
                    </tr>
                </thead>
                <tbody>
                    {customers
                        .filter(c => c.username && c.email)
                        .map((c, index) => (
                            <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px' }}>#{index + 1}</td>
                                <td style={{ padding: '10px' }}>{c.username}</td>
                                <td style={{ padding: '10px' }}>{c.email}</td>
                            </tr>
                        ))}
                </tbody>
            </table>
        </div>
    );
};

export default CustomerList;
