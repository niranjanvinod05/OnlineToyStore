import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileText, Download, History } from 'lucide-react';

const LoginHistoryList = () => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        fetch('/api/staff/login_history')
            .then(res => res.json())
            .then(data => setHistory(data));
    }, []);

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Login History Report', 14, 20);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

        autoTable(doc, {
            head: [['User', 'Time', 'IP Address']],
            body: history.map(h => [
                h.username,
                new Date(h.timestamp).toLocaleString(),
                h.ip_address
            ]),
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] }
        });
        doc.save('login_history.pdf');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(history.map(h => ({
            'User': h.username,
            'Time': new Date(h.timestamp).toLocaleString(),
            'IP Address': h.ip_address
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Login History");
        XLSX.writeFile(workbook, "login_history.xlsx");
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <History size={24} color="var(--accent)" />
                    <h3 style={{ margin: 0 }}>Login History (Last 100)</h3>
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
                        <th style={{ padding: '10px' }}>User</th>
                        <th style={{ padding: '10px' }}>Time</th>
                        <th style={{ padding: '10px' }}>IP Address</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map(h => (
                        <tr key={h.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '10px' }}>{h.username}</td>
                            <td style={{ padding: '10px' }}>{new Date(h.timestamp).toLocaleString()}</td>
                            <td style={{ padding: '10px' }}>{h.ip_address}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default LoginHistoryList;
