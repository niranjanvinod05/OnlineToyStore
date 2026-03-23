import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
    TrendingUp, Users, Package, Truck,
    Calendar, FileText, Download, X
} from 'lucide-react';

const ReportList = ({ staffView = false }) => {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [activeTab, setActiveTab] = useState('Sales');
    const [timeFilter, setTimeFilter] = useState('All');
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const ordersUrl = staffView ? '/api/staff/orders' : '/api/admin/orders';
        const productsUrl = '/api/products';

        Promise.all([
            fetch(ordersUrl).then(res => res.json()),
            fetch(productsUrl).then(res => res.json())
        ])
            .then(([ordersData, productsData]) => {
                setOrders(ordersData);
                setProducts(productsData);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching data:', err);
                setLoading(false);
            });
    }, [staffView]);

    const filterOrders = (orders) => {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const currentYear = now.getFullYear();
        const fyStart = now.getMonth() >= 3
            ? new Date(currentYear, 3, 1)
            : new Date(currentYear - 1, 3, 1);

        return orders.filter(order => {
            // Time filtering
            let timeMatch = true;
            if (timeFilter !== 'All') {
                if (!order.created_at) timeMatch = false;
                else {
                    const orderDate = new Date(order.created_at);
                    switch (timeFilter) {
                        case 'Day': timeMatch = orderDate >= startOfDay; break;
                        case 'Week': timeMatch = orderDate >= startOfWeek; break;
                        case 'Month': timeMatch = orderDate >= startOfMonth; break;
                        case 'FY': timeMatch = orderDate >= fyStart; break;
                        case 'Custom':
                            const start = startDate ? new Date(startDate) : null;
                            const end = endDate ? new Date(endDate) : null;
                            if (end) end.setHours(23, 59, 59, 999); // Include full end day

                            if (start && end) {
                                timeMatch = orderDate >= start && orderDate <= end;
                            } else if (start) {
                                timeMatch = orderDate >= start;
                            } else if (end) {
                                timeMatch = orderDate <= end;
                            }
                            break;
                    }
                }
            }
            if (!timeMatch) return false;

            // Search filtering
            if (!searchTerm) return true;
            const searchLower = searchTerm.toLowerCase();
            const customerMatch = order.customer_name?.toLowerCase().includes(searchLower) ||
                order.customer_email?.toLowerCase().includes(searchLower);
            const productMatch = order.items?.some(item => item.product_name?.toLowerCase().includes(searchLower));
            const idMatch = order.id.toString().includes(searchLower);

            return customerMatch || productMatch || idMatch;
        });
    };

    const filteredOrders = filterOrders(orders);

    const getSalesReport = () => {
        const sales = { totalRevenue: 0, totalOrders: filteredOrders.length, avgValue: 0 };
        filteredOrders.forEach(o => sales.totalRevenue += o.total_price);
        sales.avgValue = sales.totalOrders > 0 ? sales.totalRevenue / sales.totalOrders : 0;
        return sales;
    };

    const getProductPerformance = () => {
        const productSales = {};
        const searchLower = searchTerm.toLowerCase();

        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                if (searchTerm && !item.product_name?.toLowerCase().includes(searchLower)) return;

                if (!productSales[item.product_name]) {
                    productSales[item.product_name] = { quantity: 0, revenue: 0 };
                }
                productSales[item.product_name].quantity += item.quantity;
                productSales[item.product_name].revenue += item.quantity * item.price;
            });
        });
        return Object.entries(productSales)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.revenue - a.revenue);
    };

    const getCustomerReport = () => {
        const customerStats = {};
        filteredOrders.forEach(order => {
            const email = order.customer_email;
            if (!customerStats[email]) {
                customerStats[email] = { name: order.customer_name, email: email, orders: 0, totalSpent: 0 };
            }
            customerStats[email].orders += 1;
            customerStats[email].totalSpent += order.total_price;
        });
        return Object.values(customerStats).sort((a, b) => b.totalSpent - a.totalSpent);
    };

    const getPurchasesReport = () => {
        return [...filteredOrders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    };

    const getDeliveryReport = () => {
        const courierData = {};
        filteredOrders.forEach(o => {
            if (o.courier) {
                if (!courierData[o.courier]) courierData[o.courier] = { name: o.courier, count: 0 };
                courierData[o.courier].count += 1;
            }
        });
        return Object.values(courierData).sort((a, b) => b.count - a.count);
    };

    const generateOrderInvoicePDF = (order) => {
        try {
            const doc = new jsPDF();
            const accentColor = [37, 99, 235];
            const secondaryColor = [100, 116, 139];

            // Header
            doc.setFillColor(...accentColor);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(28);
            doc.setFont('helvetica', 'bold');
            doc.text('TOY STORE', 15, 25);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text('Management Portal - Official Invoice', 15, 32);

            doc.setFontSize(16);
            doc.text('TAX INVOICE', 195, 25, { align: 'right' });
            doc.setFontSize(10);
            doc.text(`Invoice #: INV-${order.id.toString().padStart(5, '0')}`, 195, 32, { align: 'right' });

            // Date & Status Bar
            doc.setFillColor(248, 250, 252);
            doc.rect(0, 40, 210, 15, 'F');
            doc.setTextColor(...secondaryColor);
            doc.setFontSize(9);
            const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
            doc.text(`Date of Issue: ${orderDate}`, 15, 50);
            doc.setTextColor(37, 99, 235);
            doc.setFont('helvetica', 'bold');
            doc.text(`STATUS: ${order.status.toUpperCase()}`, 195, 50, { align: 'right' });

            // Billing Info
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.text('BILL TO:', 15, 70);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.setTextColor(...secondaryColor);
            doc.text(order.customer_name || 'Valued Customer', 15, 77);
            doc.text(order.customer_email || '', 15, 82);

            // Table
            const tableData = order.items.map((item, index) => [
                index + 1,
                item.product_name,
                item.quantity,
                `Rs. ${item.price.toLocaleString()}`,
                `Rs. ${(item.price * item.quantity).toLocaleString()}`
            ]);

            autoTable(doc, {
                startY: 100,
                head: [['#', 'PRODUCT DESCRIPTION', 'QTY', 'UNIT PRICE', 'SUBTOTAL']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: accentColor, textColor: 255, fontSize: 9, fontStyle: 'bold', halign: 'center' },
                columnStyles: { 0: { halign: 'center' }, 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' } },
                styles: { fontSize: 9, cellPadding: 4 }
            });

            // Summary
            const finalY = doc.lastAutoTable.finalY + 15;
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(130, finalY - 5, 65, 20, 3, 3, 'F');
            doc.setTextColor(...accentColor);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(`Total: Rs. ${order.total_price.toLocaleString()}`, 190, finalY + 8, { align: 'right' });

            doc.save(`Invoice_Order_${order.id}.pdf`);
        } catch (error) {
            console.error('PDF Generation Error:', error);
        }
    };

    const generateOrderInvoiceExcel = (order) => {
        const rows = [
            ["TOY STORE - OFFICIAL INVOICE"],
            [`Invoice #: INV-${order.id.toString().padStart(5, '0')}`],
            [`Date: ${new Date(order.created_at).toLocaleString()}`],
            [""],
            ["BILL TO:"],
            [`Name: ${order.customer_name}`],
            [`Email: ${order.customer_email}`],
            [""],
            ["#", "Product Name", "Quantity", "Unit Price", "Subtotal"]
        ];

        order.items.forEach((item, idx) => {
            rows.push([idx + 1, item.product_name, item.quantity, item.price, item.price * item.quantity]);
        });

        rows.push([""]);
        rows.push(["", "", "", "TOTAL AMOUNT", order.total_price]);

        const ws = XLSX.utils.aoa_to_sheet(rows);
        ws['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 10 }, { wch: 15 }, { wch: 15 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Invoice");
        XLSX.writeFile(wb, `Invoice_Order_${order.id}.xlsx`);
    };

    const exportToExcel = () => {
        let rows = [];
        if (activeTab === 'Sales') rows = getProductPerformance().map(p => ({ Product: p.name, Qty: p.quantity, Revenue: p.revenue }));
        else if (activeTab === 'Customer') rows = getCustomerReport().map(c => ({ Name: c.name, Email: c.email, Orders: c.orders, Total: c.totalSpent }));
        else if (activeTab === 'Product') rows = products.filter(p => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(p => ({ Name: p.name, Category: p.category, Price: p.price, Stock: p.stock }));
        else if (activeTab === 'Delivery') rows = getDeliveryReport().map(d => ({ Courier: d.name, Deliveries: d.count }));
        else if (activeTab === 'Purchases') rows = getPurchasesReport().map(o => ({ Date: new Date(o.created_at).toLocaleDateString(), OrderID: o.id, Customer: o.customer_name, Total: o.total_price, Status: o.status }));

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Report");
        XLSX.writeFile(wb, `${activeTab}_Report.xlsx`);
    };

    const generatePDF = () => {
        const doc = new jsPDF();
        const accentColor = [37, 99, 235];
        const secondaryColor = [100, 116, 139];

        // --- Header & Branding ---
        doc.setFillColor(...accentColor);
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('ToyStore Management', 15, 25);

        doc.setFontSize(14);
        doc.text(`${activeTab.toUpperCase()} REPORT`, 195, 25, { align: 'right' });

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Timeline: ${timeFilter} ${searchTerm ? '| Search: ' + searchTerm : ''}`, 15, 32);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 195, 32, { align: 'right' });

        let startY = 55;

        // --- Executive Summary (for Sales/Purchases Tab) ---
        if (activeTab === 'Sales' || activeTab === 'Purchases') {
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(15, 45, 180, 20, 2, 2, 'F');

            doc.setTextColor(...secondaryColor);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('TOTAL ORDERS', 25, 53);
            doc.text('NET REVENUE', 85, 53);
            doc.text('AVG. ORDER VALUE', 145, 53);

            doc.setTextColor(...accentColor);
            doc.setFontSize(12);
            doc.text(salesStats.totalOrders.toString(), 25, 60);
            doc.text(`Rs. ${salesStats.totalRevenue.toLocaleString()}`, 85, 60);
            doc.text(`Rs. ${salesStats.avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 145, 60);
            startY = 75;
        }

        let head = [], body = [];
        if (activeTab === 'Sales') {
            head = [["#", "Product Name", "Units Sold", "Total Revenue"]];
            body = getProductPerformance().map((p, i) => [i + 1, p.name, p.quantity, `Rs. ${p.revenue.toLocaleString()}`]);
        } else if (activeTab === 'Customer') {
            head = [["#", "Customer Name", "Email Address", "Orders", "Total Spent"]];
            body = getCustomerReport().map((c, i) => [i + 1, c.name, c.email, c.orders, `Rs. ${c.totalSpent.toLocaleString()}`]);
        } else if (activeTab === 'Product') {
            head = [["#", "Product", "Category", "Price", "Current Stock"]];
            body = products.filter(p => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase())).map((p, i) => [i + 1, p.name, p.category, `Rs. ${p.price.toLocaleString()}`, `${p.stock} units`]);
        } else if (activeTab === 'Delivery') {
            head = [["#", "Courier Name", "Successful Deliveries", "Market Share"]];
            const deliveryReport = getDeliveryReport();
            body = deliveryReport.map((d, i) => [i + 1, d.name, d.count, `${((d.count / (filteredOrders.length || 1)) * 100).toFixed(1)}%`]);
        } else if (activeTab === 'Purchases') {
            head = [["#", "Date", "Customer", "Items Sum", "Amount"]];
            body = getPurchasesReport().map((o, i) => [i + 1, new Date(o.created_at).toLocaleDateString(), o.customer_name, o.items.map(it => it.product_name).join(', ').substring(0, 30) + '...', `Rs. ${o.total_price.toLocaleString()}`]);
        }

        autoTable(doc, {
            head,
            body,
            startY,
            theme: 'grid',
            headStyles: {
                fillColor: accentColor,
                textColor: 255,
                fontSize: 9,
                fontStyle: 'bold',
                halign: 'center'
            },
            styles: { fontSize: 8, cellPadding: 4 },
            alternateRowStyles: { fillColor: [250, 251, 253] }
        });

        // Footer
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(...secondaryColor);
        doc.text('Confidential Business Report - ToyStore Internal Use Only', 105, pageHeight - 10, { align: 'center' });

        doc.save(`${activeTab}_Report_${timeFilter}.pdf`);
    };

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Reports...</div>;

    const salesStats = getSalesReport();

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Management Reports</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Track sales, performance, and operational efficiency.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <TrendingUp size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search Customer or Product..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                padding: '10px 12px 10px 40px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)',
                                background: 'rgba(255,255,255,0.05)', color: 'white', fontSize: '0.9rem', width: '250px'
                            }}
                        />
                    </div>
                    <button onClick={exportToExcel} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#217346' }}><Download size={16} /> Excel</button>
                    <button onClick={generatePDF} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><FileText size={16} /> PDF</button>
                </div>
            </div>

            {(activeTab === 'Sales' || activeTab === 'Purchases') && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Orders</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--accent)' }}>{salesStats.totalOrders}</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Net Revenue</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--success)' }}>₹{salesStats.totalRevenue.toLocaleString()}</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Avg. Order Value</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--secondary)' }}>₹{salesStats.avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    </div>
                </div>
            )}

            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['Sales', 'Purchases', 'Customer', 'Product', 'Delivery'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: activeTab === tab ? 'var(--accent)' : 'rgba(255,255,255,0.05)', color: activeTab === tab ? 'white' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '600' }}>{tab}</button>
                    ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Calendar size={18} style={{ color: 'var(--accent)' }} />
                    <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'white', border: '1px solid var(--accent)' }}>
                        <option value="All">All Time</option>
                        <option value="Day">Today</option>
                        <option value="Week">This Week</option>
                        <option value="Month">This Month</option>
                        <option value="FY">Financial Year</option>
                        <option value="Custom">Custom Range</option>
                    </select>
                    {timeFilter === 'Custom' && (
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
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            {activeTab === 'Sales' && <><th style={{ padding: '12px' }}>Products</th><th style={{ padding: '12px' }}>Units Sold</th><th style={{ padding: '12px' }}>Revenue</th></>}
                            {activeTab === 'Purchases' && <><th style={{ padding: '12px' }}>Date</th><th style={{ padding: '12px' }}>Order ID</th><th style={{ padding: '12px' }}>Customer</th><th style={{ padding: '12px' }}>Amount</th><th style={{ padding: '12px' }}>Status</th></>}
                            {activeTab === 'Customer' && <><th style={{ padding: '12px' }}>Customer</th><th style={{ padding: '12px' }}>Orders</th><th style={{ padding: '12px' }}>Total Spent</th></>}
                            {activeTab === 'Product' && <><th style={{ padding: '12px' }}>Product</th><th style={{ padding: '12px' }}>Category</th><th style={{ padding: '12px' }}>Price</th><th style={{ padding: '12px' }}>Stock</th></>}
                            {activeTab === 'Delivery' && <><th style={{ padding: '12px' }}>Courier</th><th style={{ padding: '12px' }}>Deliveries</th><th style={{ padding: '12px' }}>Share</th></>}
                        </tr>
                    </thead>
                    <tbody>
                        {activeTab === 'Sales' && getProductPerformance().map((p, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '12px' }}>{p.name}</td><td style={{ padding: '12px' }}>{p.quantity}</td><td style={{ padding: '12px', fontWeight: 'bold' }}>₹{p.revenue.toLocaleString()}</td></tr>
                        ))}
                        {activeTab === 'Purchases' && getPurchasesReport().map((o, i) => (
                            <tr key={i} onClick={() => setSelectedOrder(o)} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'background 0.2s' }} className="hover-row">
                                <td style={{ padding: '12px' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                                <td style={{ padding: '12px' }}>#{o.id}</td>
                                <td style={{ padding: '12px' }}><div>{o.customer_name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{o.customer_email}</div></td>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>₹{o.total_price.toLocaleString()}</td>
                                <td style={{ padding: '12px' }}><span style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', fontSize: '0.8rem' }}>{o.status}</span></td>
                            </tr>
                        ))}
                        {activeTab === 'Customer' && getCustomerReport().map((c, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '12px' }}><div>{c.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{c.email}</div></td><td style={{ padding: '12px' }}>{c.orders}</td><td style={{ padding: '12px', fontWeight: 'bold' }}>₹{c.totalSpent.toLocaleString()}</td></tr>
                        ))}
                        {activeTab === 'Product' && products.filter(p => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase())).map((p, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '12px' }}>{p.name}</td><td style={{ padding: '12px' }}>{p.category}</td><td style={{ padding: '12px' }}>₹{p.price.toLocaleString()}</td><td style={{ padding: '12px' }}><span style={{ color: p.stock < 10 ? 'var(--error)' : 'inherit' }}>{p.stock} units</span></td></tr>
                        ))}
                        {activeTab === 'Delivery' && getDeliveryReport().map((d, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '12px' }}>{d.name}</td><td style={{ padding: '12px' }}>{d.count}</td><td style={{ padding: '12px' }}>{((d.count / (filteredOrders.length || 1)) * 100).toFixed(1)}%</td></tr>
                        ))}
                        {((activeTab !== 'Product' && filteredOrders.length === 0) || (activeTab === 'Product' && products.filter(p => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0)) && (
                            <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {
                selectedOrder && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
                        padding: '20px'
                    }} onClick={() => setSelectedOrder(null)}>
                        <div className="glass-panel" style={{
                            width: '100%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto',
                            padding: '2rem', borderRadius: '20px', position: 'relative',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                        }} onClick={e => e.stopPropagation()}>
                            <button onClick={() => setSelectedOrder(null)} style={{
                                position: 'absolute', right: '20px', top: '20px',
                                background: 'none', border: 'none', color: 'var(--text-secondary)',
                                cursor: 'pointer', padding: '5px'
                            }}><X size={24} /></button>

                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Package size={24} color="var(--accent)" /> Order Details #{selectedOrder.id}
                            </h3>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem', fontSize: '0.9rem' }}>
                                <div>
                                    <div style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>Customer</div>
                                    <div style={{ fontWeight: 'bold' }}>{selectedOrder.customer_name}</div>
                                    <div style={{ color: 'var(--text-secondary)' }}>{selectedOrder.customer_email}</div>
                                </div>
                                <div>
                                    <div style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>Date & Status</div>
                                    <div style={{ fontWeight: 'bold' }}>{new Date(selectedOrder.created_at).toLocaleString()}</div>
                                    <span style={{
                                        display: 'inline-block', marginTop: '4px', padding: '2px 8px',
                                        borderRadius: '4px', background: 'var(--accent)', color: 'white', fontSize: '0.75rem'
                                    }}>{selectedOrder.status}</span>
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                                <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Order Items</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {selectedOrder.items.map((item, idx) => (
                                        <div key={idx} style={{
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                            padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px'
                                        }}>
                                            <div>
                                                <div style={{ fontWeight: '600' }}>{item.product_name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                    ₹{item.price.toLocaleString()} × {item.quantity}
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                                                ₹{(item.price * item.quantity).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{
                                marginTop: '2rem', paddingTop: '1.5rem', borderTop: '2px solid rgba(255,255,255,0.1)',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                            }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Total Amount</span>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>
                                    ₹{selectedOrder.total_price.toLocaleString()}
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem' }}>
                                <button onClick={() => generateOrderInvoicePDF(selectedOrder)} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                                    <FileText size={18} /> Download PDF
                                </button>
                                <button onClick={() => generateOrderInvoiceExcel(selectedOrder)} className="btn-buy" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', background: '#217346' }}>
                                    <Download size={18} /> Download Excel
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default ReportList;
