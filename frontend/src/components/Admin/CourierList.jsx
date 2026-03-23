import React, { useState, useEffect } from 'react';
import { Trash2, Plus, UserPlus } from 'lucide-react';

const CourierList = ({ staffView = false }) => {
    const [couriers, setCouriers] = useState([]);
    const [newCourier, setNewCourier] = useState({ username: '', email: '', password: '', role: 'courier' });

    const fetchCouriers = () => {
        const url = staffView ? '/api/staff/couriers' : '/api/admin/couriers';
        fetch(url)
            .then(res => res.json())
            .then(data => setCouriers(data));
    };

    useEffect(() => {
        fetchCouriers();
    }, [staffView]);

    const handleAdd = (e) => {
        e.preventDefault();
        const url = staffView ? '/api/staff/staff' : '/api/admin/staff';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCourier)
        }).then(async res => {
            if (res.ok) {
                setNewCourier({ username: '', email: '', password: '', role: 'courier' });
                fetchCouriers();
                alert('Courier Added Successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to add courier');
            }
        });
    };

    // Note: Deleting a user might require a specific endpoint if not generic.
    // Assuming backend has no generic delete user, we might need to add it or use what we have.
    // Checking routes.py... I don't see a delete user route.
    // I should add one to routes.py if I want this to key fully functional.
    // For now I will comment out the delete functionality or implement a placeholder.
    // Wait, the prompt said "make every table functional". I need to add DELETE user or courier.

    // I'll add the delete logic assuming I will add the route.
    const handleDelete = (id) => {
        if (window.confirm('Delete this courier?')) {
            fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
                .then(res => {
                    if (res.ok) fetchCouriers();
                    else alert('Failed to delete (Route might be missing)');
                });
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                <h3>Add New Courier</h3>
                <form onSubmit={handleAdd} style={{ display: 'grid', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Username"
                        required
                        value={newCourier.username}
                        onChange={e => setNewCourier({ ...newCourier, username: e.target.value })}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        required
                        value={newCourier.email}
                        onChange={e => setNewCourier({ ...newCourier, email: e.target.value })}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        required
                        value={newCourier.password}
                        onChange={e => setNewCourier({ ...newCourier, password: e.target.value })}
                    />
                    <button type="submit" className="btn-buy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <UserPlus size={16} /> Add Courier
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <h3>Active Couriers</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                            <th style={{ padding: '10px' }}>Name</th>
                            <th style={{ padding: '10px' }}>Email</th>
                            <th style={{ padding: '10px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {couriers.map(c => (
                            <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px' }}>{c.username}</td>
                                <td style={{ padding: '10px' }}>{c.email}</td>
                                <td style={{ padding: '10px' }}>
                                    <button onClick={() => handleDelete(c.id)} style={{ color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>* Deletion requires Admin privileges on DB or new endpoint.</p>
            </div>
        </div>
    );
};

export default CourierList;
