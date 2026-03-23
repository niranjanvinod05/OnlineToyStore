import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileText, Download, CreditCard } from 'lucide-react';

const PaymentHistory = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        // Reusing the orders endpoint for payment history as it contains total_price
        fetch('/api/staff/orders')
            .then(res => res.json())
            .then(data => {
                // Filter for "paid" orders (assuming Shipped/Delivered/In Progress means paid in this simple app)
                // or just show all.
                setOrders(data);
            });
    }, []);

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Payment History Report', 14, 20);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

        autoTable(doc, {
            head: [['Order ID', 'Customer', 'Amount', 'Status']],
            body: orders.map(o => [
                `#${o.id}`,
                o.customer_name,
                `Rs. ${o.total_price.toLocaleString()}`,
                o.status
            ]),
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [46, 204, 113] }
        });
        doc.save('payment_history.pdf');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(orders.map(o => ({
            'Order ID': o.id,
            'Customer': o.customer_name,
            'Amount': o.total_price,
            'Status': o.status
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Payment History");
        XLSX.writeFile(workbook, "payment_history.xlsx");
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={24} color="var(--accent)" />
                    <h3 style={{ margin: 0 }}>Payment History</h3>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={exportToPDF} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 15px', background: '#e74c3c' }}>
                        <FileText size={16} /> PDF
                    </button>
                    <button onClick={exportToExcel} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 15px', background: '#27ae60' }}>
                        <Download size={16} /> Excel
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
                    {orders.map(o => (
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
