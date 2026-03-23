import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus } from 'lucide-react';

const PurchaseList = () => {
    const [purchases, setPurchases] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [products, setProducts] = useState([]);

    const [newPurchase, setNewPurchase] = useState({
        vendor_id: '',
        product_id: '',
        quantity: 1,
        total_cost: 0
    });

    const refreshData = () => {
        fetch('/api/staff/purchases').then(res => res.json()).then(setPurchases);
        fetch('/api/staff/vendors').then(res => res.json()).then(setVendors);
        fetch('/api/products').then(res => res.json()).then(setProducts);
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleAdd = (e) => {
        e.preventDefault();
        fetch('/api/staff/purchases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newPurchase)
        }).then(async res => {
            if (res.ok) {
                setNewPurchase({ vendor_id: '', product_id: '', quantity: 1, total_cost: 0 });
                refreshData();
                alert('Purchase Logged Successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to log purchase');
            }
        });
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                <h3>Log New Purchase</h3>
                <form onSubmit={handleAdd} style={{ display: 'grid', gap: '1rem' }}>
                    <select
                        required
                        value={newPurchase.vendor_id}
                        onChange={e => setNewPurchase({ ...newPurchase, vendor_id: e.target.value })}
                        style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid #444' }}
                    >
                        <option value="">Select Vendor</option>
                        {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>

                    <select
                        required
                        value={newPurchase.product_id}
                        onChange={e => setNewPurchase({ ...newPurchase, product_id: e.target.value })}
                        style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid #444' }}
                    >
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                    </select>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Quantity</label>
                            <input
                                type="number"
                                min="1"
                                required
                                value={newPurchase.quantity}
                                onChange={e => setNewPurchase({ ...newPurchase, quantity: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Cost</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={newPurchase.total_cost}
                                onChange={e => setNewPurchase({ ...newPurchase, total_cost: e.target.value })}
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-buy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <ShoppingCart size={16} /> Log Purchase
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <h3>Purchase History</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                            <th style={{ padding: '10px' }}>Date</th>
                            <th style={{ padding: '10px' }}>Vendor</th>
                            <th style={{ padding: '10px' }}>Product</th>
                            <th style={{ padding: '10px' }}>Qty</th>
                            <th style={{ padding: '10px' }}>Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchases.map(p => (
                            <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px', fontSize: '0.9rem' }}>{new Date(p.timestamp).toLocaleDateString()}</td>
                                <td style={{ padding: '10px' }}>{p.vendor_name}</td>
                                <td style={{ padding: '10px' }}>{p.product_name}</td>
                                <td style={{ padding: '10px', color: 'var(--success)', fontWeight: 'bold' }}>+{p.quantity}</td>
                                <td style={{ padding: '10px' }}>₹{p.total_cost.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PurchaseList;
