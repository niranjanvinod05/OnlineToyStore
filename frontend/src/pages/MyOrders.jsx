import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileText, Download, User, Calendar, Mail, ShoppingBag, CreditCard, ChevronRight, Package, Truck, CheckCircle, MapPin, XCircle } from 'lucide-react';

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [trackingOrderId, setTrackingOrderId] = useState(null);
    const { user } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const fetchOrders = () => {
        if (!user) return;
        setLoading(true);
        fetch(`/api/my_orders?email=${user.email}`)
            .then(res => res.json())
            .then(data => {
                setOrders(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching orders:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [user, navigate]);

    const totalSpent = orders.reduce((sum, order) => sum + order.total_price, 0);

    const generateInvoice = (order) => {
        console.log('Generating premium invoice for order:', order.id);
        try {
            const doc = new jsPDF();
            const accentColor = [37, 99, 235]; // Royal Blue
            const secondaryColor = [100, 116, 139]; // Slate Gray

            // --- Header Section ---
            doc.setFillColor(...accentColor);
            doc.rect(0, 0, 210, 40, 'F'); // Top Bar

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(28);
            doc.setFont('helvetica', 'bold');
            doc.text('TOY STORE', 15, 25);

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text('Your Premier Destination for Joy', 15, 32);

            doc.setFontSize(16);
            doc.text('TAX INVOICE', 195, 25, { align: 'right' });
            doc.setFontSize(10);
            doc.text(`Invoice #: INV-${order.id.toString().padStart(5, '0')}`, 195, 32, { align: 'right' });

            // --- Secondary Info Bar ---
            doc.setFillColor(248, 250, 252);
            doc.rect(0, 40, 210, 15, 'F');
            doc.setTextColor(...secondaryColor);
            doc.setFontSize(9);
            const orderDate = order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A';
            doc.text(`Date of Issue: ${orderDate}`, 15, 50);

            // Payment Status Badge
            const status = order.status || 'Paid';
            const isPaid = status.toLowerCase() === 'paid' || status.toLowerCase() === 'delivered';
            doc.setTextColor(isPaid ? 16 : 37, isPaid ? 185 : 99, isPaid ? 129 : 235);
            doc.setFont('helvetica', 'bold');
            doc.text(`STATUS: ${status.toUpperCase()}`, 195, 50, { align: 'right' });

            // --- Details Section (Billing & Shipping) ---
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.text('BILL TO:', 15, 70);
            if (order.shipping_address) {
                doc.text('SHIP TO:', 110, 70);
            }

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.setTextColor(...secondaryColor);

            // Billing Details
            doc.text(order.customer_name || user.username || 'Valued Customer', 15, 77);
            doc.text(order.customer_email || user.email || '', 15, 82);
            doc.text(`Phone: ${order.phone || 'N/A'}`, 15, 87);

            // Shipping Details
            if (order.shipping_address) {
                doc.text(`${order.address_type || 'Address'}: ${order.shipping_address}`, 110, 77, { maxWidth: 85 });
                let currentY = 82;
                if (order.locality || order.landmark) {
                    doc.text(`${order.locality ? order.locality + ', ' : ''}${order.landmark ? 'Landmark: ' + order.landmark : ''}`, 110, currentY, { maxWidth: 85 });
                    currentY += 5;
                }
                doc.text(`${order.city || ''}, ${order.state || ''} - ${order.zip_code || ''}`, 110, currentY);
                if (order.alt_phone) {
                    currentY += 5;
                    doc.text(`Alt Phone: ${order.alt_phone}`, 110, currentY);
                }
            }

            // --- Items Table ---
            const items = order.items || [];
            const tableData = items.map((item, index) => [
                index + 1,
                item.product_name || 'Product',
                item.quantity || 1,
                `Rs. ${(item.price || 0).toLocaleString()}`,
                `Rs. ${((item.price || 0) * (item.quantity || 1)).toLocaleString()}`
            ]);

            autoTable(doc, {
                startY: 105,
                head: [['#', 'PRODUCT DESCRIPTION', 'QTY', 'UNIT PRICE', 'SUBTOTAL']],
                body: tableData,
                theme: 'grid',
                headStyles: {
                    fillColor: accentColor,
                    textColor: 255,
                    fontSize: 9,
                    fontStyle: 'bold',
                    halign: 'center',
                    cellPadding: 4
                },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 10 },
                    1: { halign: 'left' },
                    2: { halign: 'center', cellWidth: 20 },
                    3: { halign: 'right', cellWidth: 35 },
                    4: { halign: 'right', cellWidth: 35 }
                },
                styles: {
                    fontSize: 9,
                    cellPadding: 4,
                    lineColor: [241, 245, 249],
                    lineWidth: 0.1
                },
                alternateRowStyles: {
                    fillColor: [250, 251, 253]
                }
            });

            // --- Summary Section ---
            const finalY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 105) + 15;

            // Totals Box
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(130, finalY - 5, 65, 30, 3, 3, 'F');

            doc.setFontSize(10);
            doc.setTextColor(...secondaryColor);
            doc.setFont('helvetica', 'normal');
            doc.text('Subtotal:', 135, finalY + 5);
            doc.text('Tax (0%):', 135, finalY + 12);

            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...accentColor);
            const total = (order.total_price || 0).toLocaleString();
            doc.text(`Rs. ${total}`, 190, finalY + 20, { align: 'right' });

            doc.setFontSize(10);
            doc.setTextColor(...secondaryColor);
            doc.text('Total Payable', 135, finalY + 20);

            // --- Footer ---
            const pageHeight = doc.internal.pageSize.getHeight();
            doc.setDrawColor(241, 245, 249);
            doc.line(15, pageHeight - 30, 195, pageHeight - 30);

            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...accentColor);
            doc.text('THANK YOU FOR YOUR PURCHASE!', 105, pageHeight - 20, { align: 'center' });

            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...secondaryColor);
            doc.text('This is a computer generated invoice and does not require a physical signature.', 105, pageHeight - 12, { align: 'center' });
            doc.text('ToyStore India - Quality Toys, Quality Childhood.', 105, pageHeight - 7, { align: 'center' });

            doc.save(`Invoice_Order_${order.id}.pdf`);
        } catch (error) {
            console.error('Error generating invoice:', error);
            alert('Could not generate the premium invoice. Check console.');
        }
    };

    const handleCancelOrder = (orderId) => {
        if (window.confirm('Are you sure you want to cancel this order? Stock will be restored to our inventory.')) {
            fetch('/api/customer/cancel_order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ order_id: orderId, email: user.email })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.error) {
                        showNotification(data.error, 'error');
                    } else {
                        showNotification(data.message);
                        fetchOrders();
                    }
                })
                .catch(err => {
                    console.error('Cancel order error:', err);
                    showNotification('Failed to cancel order', 'error');
                });
        }
    };

    const generateStatement = () => {
        try {
            const doc = new jsPDF();
            const accentColor = [37, 99, 235];
            const secondaryColor = [100, 116, 139];

            // --- Header & Branding ---
            doc.setFillColor(...accentColor);
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(28);
            doc.setFont('helvetica', 'bold');
            doc.text('TOY STORE', 15, 25);

            doc.setFontSize(16);
            doc.text('ACCOUNT STATEMENT', 195, 25, { align: 'right' });

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Record for: ${user.username}`, 15, 32);
            doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, 195, 32, { align: 'right' });

            // --- Account Summary Dashboard ---
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(15, 50, 180, 25, 3, 3, 'F');

            const totalSpend = orders.reduce((sum, o) => sum + (o.total_price || 0), 0);

            doc.setTextColor(...secondaryColor);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('LIFETIME ORDERS', 25, 60);
            doc.text('TOTAL INVESTMENT', 85, 60);
            doc.text('ACCOUNT STATUS', 150, 60);

            doc.setTextColor(...accentColor);
            doc.setFontSize(14);
            doc.text(orders.length.toString(), 25, 68);
            doc.text(`Rs. ${totalSpend.toLocaleString()}`, 85, 68);
            doc.text('ACTIVE', 150, 68);

            // --- Order History Table ---
            const tableData = orders.map((order, index) => [
                index + 1,
                `#${order.id.toString().padStart(5, '0')}`,
                order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A',
                order.status || 'Paid',
                `${(order.items || []).length} Product(s)`,
                `Rs. ${(order.total_price || 0).toLocaleString()}`
            ]);

            autoTable(doc, {
                startY: 85,
                head: [['#', 'ORDER ID', 'DATE', 'STATUS', 'INVENTORY', 'AMOUNT']],
                body: tableData,
                theme: 'striped',
                headStyles: {
                    fillColor: accentColor,
                    textColor: 255,
                    fontSize: 9,
                    fontStyle: 'bold',
                    halign: 'center',
                    cellPadding: 4
                },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 10 },
                    1: { halign: 'center' },
                    2: { halign: 'center' },
                    3: { halign: 'center' },
                    4: { halign: 'left' },
                    5: { halign: 'right' }
                },
                styles: {
                    fontSize: 8,
                    cellPadding: 4,
                }
            });

            // --- Footer ---
            const pageHeight = doc.internal.pageSize.getHeight();
            doc.setDrawColor(241, 245, 249);
            doc.line(15, pageHeight - 25, 195, pageHeight - 25);

            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...secondaryColor);
            doc.text('This statement is a record of your purchases at ToyStore.', 15, pageHeight - 15);
            doc.text(`Page 1 of 1`, 195, pageHeight - 15, { align: 'right' });
            doc.text('ToyStore India - Quality Toys, Quality Childhood.', 105, pageHeight - 10, { align: 'center' });

            doc.save(`Statement_ToyStore_${user.username}.pdf`);
        } catch (error) {
            console.error('Error generating statement:', error);
            alert('Could not generate the premium statement. Check console.');
        }
    };

    const OrderTracker = ({ status }) => {
        const statuses = ['Paid', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
        const currentStep = statuses.indexOf(status);
        const isCancelled = status === 'Cancelled';

        if (isCancelled) {
            return (
                <div style={{ padding: '1.5rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ background: '#dc2626', color: 'white', padding: '5px', borderRadius: '50%' }}>
                        <Package size={16} />
                    </div>
                    <strong>This order has been cancelled.</strong>
                </div>
            );
        }

        return (
            <div style={{ padding: '2rem 1rem', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
                    {statuses.map((s, idx) => {
                        const isCompleted = idx <= currentStep;
                        const isActive = idx === currentStep;
                        const icons = [
                            <ShoppingBag size={20} />,
                            <User size={20} />,
                            <Truck size={20} />,
                            <Truck size={20} />,
                            <CheckCircle size={20} />
                        ];
                        const labels = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

                        return (
                            <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '50%',
                                    background: isCompleted ? 'var(--accent)' : '#f1f5f9',
                                    color: isCompleted ? 'white' : '#94a3b8',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'all 0.3s ease',
                                    boxShadow: isActive ? '0 0 0 4px rgba(37, 99, 235, 0.1)' : 'none'
                                }}>
                                    {icons[idx]}
                                </div>
                                <span style={{
                                    fontSize: '0.75rem', fontWeight: isCompleted ? '700' : '500',
                                    color: isCompleted ? '#1e293b' : '#94a3b8',
                                    textAlign: 'center'
                                }}>
                                    {labels[idx]}
                                </span>
                            </div>
                        );
                    })}
                </div>
                {/* Progress Line */}
                <div style={{
                    position: 'absolute', top: '40px', left: '12.5%', right: '12.5%',
                    height: '2px', background: '#f1f5f9', zIndex: 0
                }}>
                    <div style={{
                        height: '100%', background: 'var(--accent)',
                        width: `${(currentStep / (statuses.length - 1)) * 100}%`,
                        transition: 'width 0.5s ease'
                    }}></div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', color: '#64748b' }}>Loading your dashboard...</div>
            </div>
        );
    }

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '100px 20px 60px' }}>
            <div className="container" style={{ maxWidth: '1100px' }}>

                {/* Header Section */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '800', color: '#1e293b', fontFamily: "'Outfit', sans-serif" }}>Dashboard</h1>
                        <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: '1rem' }}>Welcome back, <span style={{ fontWeight: '600', color: 'var(--accent)' }}>{user.username}</span></p>
                    </div>
                    {orders.length > 0 && (
                        <button
                            onClick={generateStatement}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px',
                                background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
                                color: '#1e293b', fontWeight: '600', fontSize: '0.9rem', cursor: 'pointer',
                                transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                            onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                        >
                            <FileText size={18} color="var(--accent)" /> Download Full Statement
                        </button>
                    )}
                </div>

                {/* Profile Summary Card */}
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.5rem', marginBottom: '3rem'
                }}>
                    <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                            <div style={{ padding: '10px', background: 'rgba(37, 99, 235, 0.08)', borderRadius: '12px', color: 'var(--accent)' }}>
                                <User size={20} />
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Account Info</span>
                        </div>
                        <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '1.1rem' }}>{user.username}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '4px' }}>{user.email}</div>
                    </div>

                    <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                            <div style={{ padding: '10px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: '12px', color: '#10b981' }}>
                                <ShoppingBag size={20} />
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Orders</span>
                        </div>
                        <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '1.8rem' }}>{orders.length}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '4px' }}>Lifetime purchases</div>
                    </div>

                    <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                            <div style={{ padding: '10px', background: 'rgba(245, 158, 11, 0.08)', borderRadius: '12px', color: '#f59e0b' }}>
                                <CreditCard size={20} />
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Spend</span>
                        </div>
                        <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '1.8rem' }}>₹{totalSpent.toLocaleString()}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '4px' }}>Amount invested in joy</div>
                    </div>
                </div>

                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#1e293b', marginBottom: '1.5rem' }}>Recent Orders</h3>

                {orders.length === 0 ? (
                    <div style={{ background: '#fff', padding: '4rem 2rem', textAlign: 'center', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
                        <div style={{ width: '80px', height: '80px', background: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <ShoppingBag size={40} color="#cbd5e1" />
                        </div>
                        <h3 style={{ fontSize: '1.3rem', color: '#1e293b' }}>No orders placed yet</h3>
                        <p style={{ color: '#64748b', maxWidth: '300px', margin: '1rem auto 2rem' }}>Experience the magic of ToyStore by placing your first order today!</p>
                        <button
                            className="hero-btn"
                            onClick={() => navigate('/')}
                            style={{ padding: '12px 30px' }}
                        >
                            Explore Collection
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {orders.map(order => (
                            <div
                                key={order.id}
                                style={{
                                    background: '#fff', padding: '2rem', borderRadius: '24px',
                                    boxShadow: '0 4px 25px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9',
                                    transition: 'transform 0.2s', cursor: 'default'
                                }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                        <div style={{ width: '56px', height: '56px', background: '#f8fafc', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                            <FileText size={24} />
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>#{order.id} • {new Date(order.created_at).toLocaleDateString()}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                                <div style={{
                                                    width: '8px', height: '8px', borderRadius: '50%',
                                                    background: order.status === 'Delivered' ? '#10b981' : order.status === 'Cancelled' ? '#ef4444' : 'var(--accent)'
                                                }}></div>
                                                <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1e293b' }}>{order.status}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>₹{order.total_price.toLocaleString()}</div>
                                        <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '12px' }}>
                                            <button
                                                onClick={() => setTrackingOrderId(trackingOrderId === order.id ? null : order.id)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '6px',
                                                    background: 'none', border: 'none', color: 'var(--accent)',
                                                    fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', padding: '4px 0'
                                                }}
                                            >
                                                <MapPin size={14} /> {trackingOrderId === order.id ? 'Hide Tracking' : 'Track Order'}
                                            </button>
                                            <button
                                                onClick={() => generateInvoice(order)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '6px',
                                                    background: 'none', border: 'none', color: 'var(--accent)',
                                                    fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', padding: '4px 0'
                                                }}
                                            >
                                                <Download size={14} /> Invoice
                                            </button>
                                            {(order.status === 'Paid' || order.status === 'Processing' || order.status === 'Pending') && (
                                                <button
                                                    onClick={() => handleCancelOrder(order.id)}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: '6px',
                                                        background: 'none', border: 'none', color: '#ef4444',
                                                        fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', padding: '4px 0'
                                                    }}
                                                >
                                                    <XCircle size={14} /> Cancel Order
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {trackingOrderId === order.id && (
                                    <div style={{ marginBottom: '1.5rem', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
                                        <OrderTracker status={order.status} />
                                    </div>
                                )}

                                <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Order Details</div>
                                    <div style={{ display: 'grid', gap: '12px' }}>
                                        {order.items.map((item, idx) => (
                                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ fontSize: '0.9rem', color: '#1e293b', fontWeight: '500' }}>{item.product_name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#64748b', padding: '2px 8px', background: '#fff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>x{item.quantity}</div>
                                                </div>
                                                <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1e293b' }}>₹{item.price.toLocaleString()}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyOrders;
