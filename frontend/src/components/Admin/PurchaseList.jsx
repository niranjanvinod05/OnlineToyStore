import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, FileText, Download, FileDown, Briefcase, Calendar, User, Package, CreditCard } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { useNotification } from '../../context/NotificationContext';

const PurchaseList = ({ staffView = false }) => {
    const [purchases, setPurchases] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [products, setProducts] = useState([]);
    const [timeFilter, setTimeFilter] = useState('All Time');
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    const [newPurchase, setNewPurchase] = useState({
        vendor_id: '',
        product_id: '',
        quantity: 1,
        total_cost: 0
    });

    const { showNotification } = useNotification();

    const refreshData = () => {
        const purchasesUrl = staffView ? '/api/staff/purchases' : '/api/admin/purchases';
        const vendorsUrl = staffView ? '/api/staff/vendors' : '/api/admin/vendors';

        fetch(purchasesUrl).then(res => res.json()).then(setPurchases);
        fetch(vendorsUrl).then(res => res.json()).then(setVendors);
        fetch('/api/products').then(res => res.json()).then(setProducts);
    };

    useEffect(() => {
        refreshData();
    }, [staffView]);

    const getFilteredPurchases = () => {
        if (timeFilter === 'All Time') return purchases;
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        return purchases.filter(p => {
            const pDate = new Date(p.timestamp);
            const pDateStart = new Date(pDate.getFullYear(), pDate.getMonth(), pDate.getDate());

            if (timeFilter === 'Today') {
                return pDateStart.getTime() === startOfToday.getTime();
            }
            if (timeFilter === 'This Week') {
                const diffDays = (now - pDate) / (1000 * 60 * 60 * 24);
                return diffDays <= 7;
            }
            if (timeFilter === 'This Month') {
                return pDate.getMonth() === now.getMonth() && pDate.getFullYear() === now.getFullYear();
            }
            if (timeFilter === 'Financial Year') {
                // FY in India starts April 1st
                let fyStart;
                if (now.getMonth() >= 3) { // April (index 3) or later
                    fyStart = new Date(now.getFullYear(), 3, 1);
                } else {
                    fyStart = new Date(now.getFullYear() - 1, 3, 1);
                }
                return pDate >= fyStart;
            }
            if (timeFilter === 'Custom Range') {
                const start = startDate ? new Date(startDate) : null;
                const end = endDate ? new Date(endDate) : null;
                if (end) end.setHours(23, 59, 59, 999);

                if (start && end) return pDate >= start && pDate <= end;
                if (start) return pDate >= start;
                if (end) return pDate <= end;
            }
            return true;
        });
    };

    const filteredPurchases = getFilteredPurchases();

    const handleAdd = (e) => {
        e.preventDefault();
        const url = staffView ? '/api/staff/purchases' : '/api/admin/purchases';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newPurchase)
        }).then(async res => {
            if (res.ok) {
                setNewPurchase({ vendor_id: '', product_id: '', quantity: 1, total_cost: 0 });
                refreshData();
                showNotification ? showNotification('Purchase Logged Successfully') : alert('Purchase Logged Successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to log purchase');
            }
        });
    };

    const generatePDFReport = (dataToExport, title = "Purchase Invoice") => {
        try {
            const doc = new jsPDF();
            const accentColor = [37, 99, 235];
            const secondaryColor = [100, 116, 139];

            // --- Header ---
            doc.setFillColor(...accentColor);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24); doc.setFont('helvetica', 'bold');
            doc.text('TOY STORE', 15, 25);
            doc.setFontSize(10); doc.setFont('helvetica', 'normal');
            doc.text('Procurement & Inventory Division', 15, 32);

            doc.setFontSize(16); doc.text(title.toUpperCase(), 195, 25, { align: 'right' });
            doc.setFontSize(10); doc.text(`Generated: ${new Date().toLocaleString()}`, 195, 32, { align: 'right' });

            // --- Summary Section ---
            const totalQty = dataToExport.reduce((s, p) => s + p.quantity, 0);
            const totalCost = dataToExport.reduce((s, p) => s + p.total_cost, 0);

            doc.setFillColor(248, 250, 252);
            doc.roundedRect(15, 50, 180, 20, 3, 3, 'F');
            doc.setTextColor(...secondaryColor);
            doc.setFontSize(9); doc.setFont('helvetica', 'bold');
            doc.text('TOTAL ITEMS LOGGED', 20, 58);
            doc.text('TOTAL PROCUREMENT VALUE', 130, 58);
            doc.setTextColor(...accentColor);
            doc.setFontSize(12);
            doc.text(totalQty.toString(), 20, 65);
            doc.text(`Rs. ${totalCost.toLocaleString()}`, 130, 65);

            // --- Table ---
            const tableRows = dataToExport.map((p, i) => [
                i + 1,
                new Date(p.timestamp).toLocaleDateString(),
                p.vendor_name,
                p.product_name,
                p.quantity,
                `Rs. ${p.total_cost.toLocaleString()}`
            ]);

            autoTable(doc, {
                startY: 80,
                head: [['#', 'Date', 'Vendor', 'Product', 'Qty', 'Amount']],
                body: tableRows,
                theme: 'grid',
                headStyles: { fillColor: accentColor, textColor: 255 },
                styles: { fontSize: 8, cellPadding: 4 }
            });

            const pageHeight = doc.internal.pageSize.getHeight();
            doc.setFontSize(8); doc.setTextColor(...secondaryColor);
            doc.text('Automated internal report - confidential.', 105, pageHeight - 10, { align: 'center' });

            doc.save(`${title.replace(/ /g, '_')}_${new Date().getTime()}.pdf`);
        } catch (error) {
            console.error('PDF Error:', error);
            alert('Failed to generate PDF.');
        }
    };

    const generateExcelReport = (dataToExport, title = "Purchases") => {
        try {
            const wsData = dataToExport.map(p => ({
                'ID': p.id,
                'Date': new Date(p.timestamp).toLocaleDateString(),
                'Vendor': p.vendor_name,
                'Product': p.product_name,
                'Quantity': p.quantity,
                'Total Cost (INR)': p.total_cost,
                'Status': 'Completed'
            }));
            const ws = XLSX.utils.json_to_sheet(wsData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Records");
            XLSX.writeFile(wb, `${title.replace(/ /g, '_')}_Archive.xlsx`);
        } catch (error) {
            console.error('Excel Error:', error);
            alert('Failed to export Excel.');
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'var(--accent)', color: 'white', padding: '8px', borderRadius: '8px' }}>
                        <Plus size={20} />
                    </div>
                    <h3 style={{ margin: 0 }}>Log New Purchase</h3>
                </div>
                <form onSubmit={handleAdd} style={{ display: 'grid', gap: '1rem' }}>
                    <select
                        required
                        value={newPurchase.vendor_id}
                        onChange={e => setNewPurchase({ ...newPurchase, vendor_id: e.target.value })}
                        style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <option value="">Select Vendor</option>
                        {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>

                    <select
                        required
                        value={newPurchase.product_id}
                        onChange={e => setNewPurchase({ ...newPurchase, product_id: e.target.value })}
                        style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                    </select>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Quantity</label>
                            <input
                                type="number"
                                min="1"
                                required
                                value={newPurchase.quantity}
                                onChange={e => setNewPurchase({ ...newPurchase, quantity: e.target.value })}
                                style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 'bold' }}
                            />
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Total Cost (₹)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={newPurchase.total_cost}
                                onChange={e => setNewPurchase({ ...newPurchase, total_cost: e.target.value })}
                                style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 'bold' }}
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-buy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '14px', borderRadius: '8px', marginTop: '0.5rem' }}>
                        <ShoppingCart size={18} /> Log Purchase
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h3 style={{ margin: 0 }}>Inventory Procurement Logs</h3>
                        <p style={{ margin: '5px 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track and export purchase data</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {/* Range Dropdown */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '5px 12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <Calendar size={16} color="var(--accent)" />
                            <select
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', outline: 'none' }}
                            >
                                <option value="All Time">All Time</option>
                                <option value="Today">Today</option>
                                <option value="This Week">This Week</option>
                                <option value="This Month">This Month</option>
                                <option value="Financial Year">Financial Year</option>
                                <option value="Custom Range">Custom Range</option>
                            </select>
                        </div>
                        {timeFilter === 'Custom Range' && (
                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    style={{ padding: '6px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.85rem' }}
                                />
                                <span style={{ color: 'var(--text-secondary)' }}>to</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    style={{ padding: '6px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.85rem' }}
                                />
                            </div>
                        )}

                        {/* Bulk Exports */}
                        <div style={{ display: 'flex', gap: '5px' }}>
                            <button
                                onClick={() => generatePDFReport(filteredPurchases, `Purchase Report - ${timeFilter}`)}
                                title="Bulk PDF Export"
                                style={{ padding: '8px 12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}
                            >
                                <FileDown size={16} /> PDF
                            </button>
                            <button
                                onClick={() => generateExcelReport(filteredPurchases, `Purchases_${timeFilter}`)}
                                title="Bulk Excel Export"
                                style={{ padding: '8px 12px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}
                            >
                                <FileText size={16} /> Excel
                            </button>
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '12px' }}>Date</th>
                                <th style={{ padding: '12px' }}>Vendor & Product</th>
                                <th style={{ padding: '12px' }}>Quantity</th>
                                <th style={{ padding: '12px' }}>Amount</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPurchases.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        <Package size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                        <p>No records found for this period.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredPurchases.map(p => (
                                    <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{new Date(p.timestamp).toLocaleDateString()}</div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>ID: #{p.id}</div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{p.product_name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>via {p.vendor_name}</div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--success)', fontWeight: 'bold' }}>
                                                <Plus size={14} /> {p.quantity}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: '700' }}>₹{p.total_cost.toLocaleString()}</div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button
                                                    onClick={() => generatePDFReport([p], `Invoice_ID_${p.id}`)}
                                                    title="Download Single PDF"
                                                    style={{ padding: '6px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.05)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.1)', cursor: 'pointer' }}
                                                >
                                                    <FileText size={16} />
                                                </button>
                                                <button
                                                    onClick={() => generateExcelReport([p], `Invoice_ID_${p.id}`)}
                                                    title="Download Single Excel"
                                                    style={{ padding: '6px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.05)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.1)', cursor: 'pointer' }}
                                                >
                                                    <Download size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PurchaseList;
