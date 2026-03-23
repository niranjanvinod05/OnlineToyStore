import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileText, Download, History } from 'lucide-react';

const LoginHistoryList = ({ staffView = false }) => {
    const [history, setHistory] = useState([]);
    const [timeRange, setTimeRange] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const url = staffView ? '/api/staff/login_history' : '/api/admin/login_history';
        fetch(url)
            .then(res => res.json())
            .then(data => setHistory(data));
    }, [staffView]);

    const filteredHistory = history.filter(h => {
        const itemDate = new Date(h.timestamp);
        const now = new Date();

        // Search filtering
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch =
                h.username?.toLowerCase().includes(searchLower) ||
                h.ip_address?.toLowerCase().includes(searchLower);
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
        const rangeText = timeRange === 'custom' ? `From ${startDate} To ${endDate}` : timeRange.charAt(0).toUpperCase() + timeRange.slice(1);
        doc.setFontSize(18);
        doc.text(`Login History Report (${rangeText})`, 14, 20);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);
        doc.text(`Total Records: ${filteredHistory.length}${searchTerm ? ` (Search: ${searchTerm})` : ''}`, 14, 33);

        autoTable(doc, {
            head: [['User', 'Time', 'IP Address']],
            body: filteredHistory.map(h => [
                h.username,
                new Date(h.timestamp).toLocaleString(),
                h.ip_address
            ]),
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] }
        });
        doc.save(`login_history_${timeRange}.pdf`);
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredHistory.map(h => ({
            'User': h.username,
            'Time': new Date(h.timestamp).toLocaleString(),
            'IP Address': h.ip_address
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Login History");
        XLSX.writeFile(workbook, `login_history_${timeRange}.xlsx`);
    };

    return (
        <div className="glass-panel" style={{ padding: '1.4rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <History size={24} color="var(--accent)" />
                    <h3 style={{ margin: 0 }}>Login History</h3>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Search user or IP..."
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
                        <History size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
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

            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Showing {filteredHistory.length} records
            </div>

            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                        <tr style={{ background: '#1e293b', textAlign: 'left', color: 'var(--text-secondary)' }}>
                            <th style={{ padding: '10px' }}>User</th>
                            <th style={{ padding: '10px' }}>Time</th>
                            <th style={{ padding: '10px' }}>IP Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredHistory.map(h => (
                            <tr key={h.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px' }}>{h.username}</td>
                                <td style={{ padding: '10px' }}>{new Date(h.timestamp).toLocaleString()}</td>
                                <td style={{ padding: '10px' }}>{h.ip_address}</td>
                            </tr>
                        ))}
                        {filteredHistory.length === 0 && (
                            <tr>
                                <td colSpan="3" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>No records found for this period.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LoginHistoryList;
