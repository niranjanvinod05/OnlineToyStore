import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileText, Download, CreditCard } from 'lucide-react';

const PaymentHistory = ({ staffView = false }) => {
    const [orders, setOrders] = useState([]);
    const [timeRange, setTimeRange] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const url = staffView ? '/api/staff/orders' : '/api/admin/orders';
        fetch(url)
            .then(res => res.json())
            .then(data => {
                setOrders(data);
            });
    }, [staffView]);

    const filteredOrders = orders.filter(o => {
        const itemDate = new Date(o.created_at);
        const now = new Date();

        // Search filtering
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch =
                o.customer_name?.toLowerCase().includes(searchLower) ||
                o.id.toString().includes(searchLower);
            if (!matchesSearch) return false;
        }

        switch (timeRange) {
            case 'today':
                return itemDate.toDateString() === now.toDateString();
            case 'week':
                const lastWeek = new Date();
                lastWeek.setDate(now.getDate() - 7);
                return itemDate >= lastWeek;
            case 'month':
                return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
            case 'year':
                return itemDate.getFullYear() === now.getFullYear();
            case 'custom':
                const start = startDate ? new Date(startDate) : null;
                const end = endDate ? new Date(endDate) : null;
                if (end) end.setHours(23, 59, 59, 999);

                if (start && end) return itemDate >= start && itemDate <= end;
                if (start) return itemDate >= start;
                if (end) return itemDate <= end;
                return true;
            default:
                return true;
        }
    });

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Payment History Report', 14, 20);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);
        doc.text(`Filter: ${timeRange} | Search: ${searchTerm || 'None'}`, 14, 33);

        autoTable(doc, {
            head: [['Order ID', 'Customer', 'Amount', 'Status', 'Date']],
            body: filteredOrders.map(o => [
                `#${o.id}`,
                o.customer_name,
                `Rs. ${o.total_price.toLocaleString()}`,
                o.status,
                new Date(o.created_at).toLocaleDateString()
            ]),
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: [46, 204, 113] }
        });
        doc.save('payment_history.pdf');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredOrders.map(o => ({
            'Order ID': o.id,
            'Customer': o.customer_name,
            'Amount': o.total_price,
            'Status': o.status,
            'Date': new Date(o.created_at).toLocaleDateString()
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Payment History");
        XLSX.writeFile(workbook, "payment_history.xlsx");
    };

    return (
        <div className="glass-panel" style={{ padding: '1.4rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', gap: '15px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={24} color="var(--accent)" />
                    <h3 style={{ margin: 0 }}>Payment History</h3>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Search Order ID or Customer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                padding: '6px 10px',
                                paddingLeft: '30px',
                                borderRadius: '8px',
                                background: 'rgba(255,255,255,0.05)',
                                color: 'white',
                                border: '1px solid rgba(255,255,255,0.1)',
                                fontSize: '0.85rem'
                            }}
                        />
                        <CreditCard size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    </div>

                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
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
                        <option value="custom">Custom Range</option>
                    </select>

                    {timeRange === 'custom' && (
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

                    <button onClick={exportToPDF} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#e74c3c', fontSize: '0.85rem' }}>
                        <FileText size={14} /> PDF
                    </button>
                    <button onClick={exportToExcel} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#27ae60', fontSize: '0.85rem' }}>
                        <Download size={14} /> Excel
                    </button>
                </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <thead>
                    <tr style={{ background: 'var(--bg-secondary)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                        <th style={{ padding: '10px' }}>Order ID</th>
                        <th style={{ padding: '10px' }}>Customer</th>
                        <th style={{ padding: '10px' }}>Amount</th>
                        <th style={{ padding: '10px' }}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredOrders.map(o => (
                        <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '10px' }}>#{o.id}</td>
                            <td style={{ padding: '10px' }}>{o.customer_name}</td>
                            <td style={{ padding: '10px', color: 'var(--success)', fontWeight: 'bold' }}>₹{o.total_price.toLocaleString()}</td>
                            <td style={{ padding: '10px' }}>
                                <span style={{
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    background: o.status === 'Cancelled' ? 'rgba(255,0,0,0.1)' : 'rgba(0,255,0,0.1)',
                                    color: o.status === 'Cancelled' ? 'red' : 'green',
                                    fontSize: '0.8rem'
                                }}>{o.status}</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PaymentHistory;
