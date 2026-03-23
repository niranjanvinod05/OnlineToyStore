import React, { useState, useEffect } from 'react';
import { Trash2, Building } from 'lucide-react';

const VendorList = ({ staffView = false }) => {
    const [vendors, setVendors] = useState([]);
    const [newVendor, setNewVendor] = useState({ name: '', contact_email: '', phone: '', address: '' });

    const fetchVendors = () => {
        const url = staffView ? '/api/staff/vendors' : '/api/admin/vendors';
        fetch(url)
            .then(res => res.json())
            .then(data => setVendors(data));
    };

    useEffect(() => {
        fetchVendors();
    }, [staffView]);

    const handleAdd = (e) => {
        e.preventDefault();

        // Phone validation: numeric only and minimum 10 digits
        const phoneRegex = /^\d+$/;
        if (!phoneRegex.test(newVendor.phone)) {
            alert('Phone number must contain only numbers.');
            return;
        }
        if (newVendor.phone.length < 10) {
            alert('Phone number must be at least 10 digits long.');
            return;
        }

        const url = staffView ? '/api/staff/vendors' : '/api/admin/vendors';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newVendor)
        }).then(async res => {
            const data = await res.json();
            if (res.ok) {
                setNewVendor({ name: '', contact_email: '', phone: '', address: '' });
                fetchVendors();
                alert('Vendor Added Successfully');
            } else {
                alert(data.error || 'Failed to add vendor');
            }
        });
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this vendor?')) {
            fetch(`/api/admin/vendors/${id}`, { method: 'DELETE' })
                .then(res => {
                    if (res.ok) fetchVendors();
                    else alert('Failed to delete vendor');
                });
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                <h3>Add New Vendor</h3>
                <form onSubmit={handleAdd} style={{ display: 'grid', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Vendor Name"
                        required
                        value={newVendor.name}
                        onChange={e => setNewVendor({ ...newVendor, name: e.target.value })}
                    />
                    <input
                        type="email"
                        placeholder="Contact Email"
                        value={newVendor.contact_email}
                        onChange={e => setNewVendor({ ...newVendor, contact_email: e.target.value })}
                    />
                    <input
                        type="tel"
                        placeholder="Phone"
                        required
                        pattern="\d{10,}"
                        title="Phone number must be at least 10 digits"
                        value={newVendor.phone}
                        onChange={e => setNewVendor({ ...newVendor, phone: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Address"
                        value={newVendor.address}
                        onChange={e => setNewVendor({ ...newVendor, address: e.target.value })}
                    />
                    <button type="submit" className="btn-buy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <Building size={16} /> Add Vendor
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <h3>Active Vendors</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                            <th style={{ padding: '10px' }}>Name</th>
                            <th style={{ padding: '10px' }}>Email</th>
                            <th style={{ padding: '10px' }}>Phone</th>
                            <th style={{ padding: '10px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vendors.map(v => (
                            <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px' }}>{v.name}</td>
                                <td style={{ padding: '10px' }}>{v.contact_email}</td>
                                <td style={{ padding: '10px' }}>{v.phone}</td>
                                <td style={{ padding: '10px' }}>
                                    <button onClick={() => handleDelete(v.id)} style={{ color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default VendorList;
