import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, CreditCard, Lock, ArrowLeft, MapPin, Globe, Navigation, AlertTriangle } from 'lucide-react';


function Checkout() {
    const { cart, clearCart, validateCart, stockIssues } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    // Validate stock on mount so stale cart items are caught before payment
    useEffect(() => {
        if (cart.length > 0) {
            validateCart();
        }
    }, []);

    const [formData, setFormData] = useState({
        name: user?.username || '',
        email: user?.email || '',
        phone: '',
        zipCode: '',
        locality: '',
        address: '',
        city: '',
        state: '',
        landmark: '',
        altPhone: '',
        addressType: 'Home'
    });
    const [loading, setLoading] = useState(false);

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 0;
    const total = subtotal + shipping;


    const labelStyle = {
        display: 'block',
        fontSize: '0.8rem',
        fontWeight: '700',
        color: '#64748b',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    };

    const inputStyle = {
        width: '100%',
        padding: '16px',
        borderRadius: '14px',
        border: '1.5px solid #e2e8f0',
        fontSize: '1rem',
        outline: 'none',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        background: '#fff',
        color: '#1a1a2e',
        fontWeight: '500'
    };

    const handleLocationFetch = () => {
        if (!navigator.geolocation) {
            showNotification('Geolocation is not supported by your browser', 'error');
            return;
        }

        showNotification('Fetching your location...', 'info');
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
                const data = await response.json();

                if (data.address) {
                    const addr = data.address;
                    setFormData(prev => ({
                        ...prev,
                        zipCode: addr.postcode || prev.zipCode,
                        city: addr.city || addr.town || addr.village || addr.suburb || prev.city,
                        state: addr.state || prev.state,
                        locality: addr.suburb || addr.neighbourhood || addr.road || prev.locality,
                        address: data.display_name.split(',').slice(0, 2).join(', ') || prev.address
                    }));
                    showNotification('Location updated!', 'success');
                }
            } catch (err) {
                showNotification('Failed to fetch address details', 'error');
            }
        }, () => {
            showNotification('Permission denied or location unavailable', 'error');
        });
    };

    const processOrder = async (response) => {
        setLoading(true);
        try {
            const verifyRes = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer_name: formData.name,
                    customer_email: formData.email,
                    total_price: total,
                    items: cart.map(item => ({
                        product_id: item.product_id,
                        quantity: item.quantity,
                        price: item.price
                    })),
                    razorpay_signature: response.razorpay_signature,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    shipping_address: formData.address,
                    city: formData.city,
                    state: formData.state,
                    zip_code: formData.zipCode,
                    phone: formData.phone,
                    locality: formData.locality,
                    landmark: formData.landmark,
                    alt_phone: formData.altPhone,
                    address_type: formData.addressType,
                    country: 'India'
                })
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
                showNotification('Payment Successful! Order Placed.', 'success');
                clearCart();
                navigate('/my-orders');
            } else {
                showNotification(verifyData.error || 'Payment failed to process', 'error');
            }
        } catch (err) {
            showNotification('Error capturing order', 'error');
        } finally {
            setLoading(false);
        }
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            showNotification('Your cart is empty!', 'error');
            return;
        }

        // Re-validate stock right before payment
        setLoading(true);
        const issues = await validateCart();
        if (issues.length > 0) {
            const names = issues.map(i => i.name).join(', ');
            showNotification(`Some items are out of stock: ${names}. Please update your cart.`, 'error');
            setLoading(false);
            return;
        }

        // Ensure Razorpay script is loaded
        const isLoaded = await loadRazorpay();
        if (!isLoaded) {
            showNotification('Razorpay SDK failed to load. Are you online?', 'error');
            setLoading(false);
            return;
        }
        try {
            // 1. Create Order on Backend
            const orderRes = await fetch('/api/create-razorpay-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: total * 100 }) // Amount in paise
            });

            const orderData = await orderRes.json();

            if (!orderRes.ok) throw new Error(orderData.error || 'Failed to create order');


            // 3. Configure Razorpay Options (Real Payment)
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_SMqZLUdF9R4kDW',
                amount: orderData.amount,
                currency: orderData.currency,
                name: "ToyStore",
                description: "Purchase of Toys",
                order_id: orderData.id,
                handler: async (response) => {
                    // Success callback
                    await processOrder(response);
                },
                prefill: {
                    name: formData.name,
                    email: formData.email
                },
                theme: {
                    color: "#2563eb"
                },
                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    }
                }
            };


            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                showNotification(response.error.description, 'error');
                setLoading(false);
            });
            rzp.open();

        } catch (err) {
            showNotification(err.message || 'Something went wrong', 'error');
            setLoading(false);
        }
    };

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '100px 20px', position: 'relative', overflow: 'hidden' }}>
            {/* Background Decorations */}
            <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.03)', zIndex: 0 }}></div>
            <div style={{ position: 'absolute', bottom: '-100px', left: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.02)', zIndex: 0 }}></div>

            <div className="container" style={{ maxWidth: '1100px', position: 'relative', zIndex: 1 }}>

                <div style={{ marginBottom: '3rem' }}>
                    <Link to="/cart" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontSize: '0.9rem', width: 'fit-content' }}>
                        <ArrowLeft size={16} /> Return to Bag
                    </Link>
                    <h1 style={{ margin: '1rem 0 0', fontSize: '2.5rem', fontWeight: '800', color: '#1a1a2e', fontFamily: "'Outfit', sans-serif" }}>Checkout</h1>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem', alignItems: 'start' }}>
                    {/* Left: Shipping Info */}
                    <div style={{ display: 'grid', gap: '2rem' }}>
                        <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2rem' }}>
                                <div style={{ width: '45px', height: '45px', background: 'rgba(37, 99, 235, 0.08)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                    <ShieldCheck size={22} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700', color: '#1a1a2e' }}>Checkout Details</h3>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Enter your shipping and contact information</p>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '2rem' }}>
                                {/* Advanced Address Form */}
                                <div style={{
                                    background: '#fcfcfd',
                                    padding: '2.5rem',
                                    borderRadius: '24px',
                                    border: '1px solid #f1f5f9',
                                    display: 'grid',
                                    gap: '1.5rem',
                                    position: 'relative'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', background: 'rgba(37, 99, 235, 0.08)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                                <MapPin size={20} />
                                            </div>
                                            <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#1a1a2e' }}>Shipping Address</h4>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleLocationFetch}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
                                                background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '10px',
                                                fontSize: '0.9rem', fontWeight: '700', cursor: 'pointer', transition: '0.2s',
                                                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                        >
                                            <Navigation size={16} /> Use my current location
                                        </button>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                        <div>
                                            <label style={labelStyle}>Full Name</label>
                                            <input
                                                type="text" required placeholder="Name"
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>10-digit mobile number</label>
                                            <input
                                                type="tel" required placeholder="Mobile Number"
                                                pattern="[0-9]{10}" title="Please enter 10 digit mobile number"
                                                value={formData.phone}
                                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Email Address (For receipt)</label>
                                        <input
                                            type="email" required placeholder="john@example.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            style={inputStyle}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                        <div>
                                            <label style={labelStyle}>Pincode</label>
                                            <input
                                                type="text" required placeholder="Pincode"
                                                pattern="[0-9]{6}" title="6 digit pincode"
                                                value={formData.zipCode}
                                                onChange={e => setFormData({ ...formData, zipCode: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Locality</label>
                                            <input
                                                type="text" required placeholder="Locality"
                                                value={formData.locality}
                                                onChange={e => setFormData({ ...formData, locality: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Address (Area and Street)</label>
                                        <textarea
                                            required
                                            placeholder="Address"
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            style={{ ...inputStyle, minHeight: '100px', resize: 'none' }}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                        <div>
                                            <label style={labelStyle}>City/District/Town</label>
                                            <input
                                                type="text" required placeholder="City"
                                                value={formData.city}
                                                onChange={e => setFormData({ ...formData, city: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>State</label>
                                            <select
                                                required
                                                value={formData.state}
                                                onChange={e => setFormData({ ...formData, state: e.target.value })}
                                                style={{ ...inputStyle, padding: '16px' }}
                                            >
                                                <option value="">--Select State--</option>
                                                <option value="Andhra Pradesh">Andhra Pradesh</option>
                                                <option value="Karnataka">Karnataka</option>
                                                <option value="Kerala">Kerala</option>
                                                <option value="Maharashtra">Maharashtra</option>
                                                <option value="Tamil Nadu">Tamil Nadu</option>
                                                <option value="Telangana">Telangana</option>
                                                <option value="Delhi">Delhi</option>
                                                <option value="West Bengal">West Bengal</option>
                                                <option value="Gujarat">Gujarat</option>
                                                <option value="Rajasthan">Rajasthan</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                        <div>
                                            <label style={labelStyle}>Landmark (Optional)</label>
                                            <input
                                                type="text" placeholder="Landmark"
                                                value={formData.landmark}
                                                onChange={e => setFormData({ ...formData, landmark: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Alternate Phone (Optional)</label>
                                            <input
                                                type="tel" placeholder="Alt Mobile"
                                                pattern="[0-9]{10}"
                                                value={formData.altPhone}
                                                onChange={e => setFormData({ ...formData, altPhone: e.target.value })}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Address Type</label>
                                        <div style={{ display: 'flex', gap: '20px', marginTop: '5px' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '1rem', color: '#1a1a2e', fontWeight: '600' }}>
                                                <input
                                                    type="radio" name="addressType" value="Home"
                                                    checked={formData.addressType === 'Home'}
                                                    onChange={e => setFormData({ ...formData, addressType: e.target.value })}
                                                    style={{ accentColor: 'var(--accent)', width: '20px', height: '20px' }}
                                                /> Home
                                            </label>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '1rem', color: '#1a1a2e', fontWeight: '600' }}>
                                                <input
                                                    type="radio" name="addressType" value="Work"
                                                    checked={formData.addressType === 'Work'}
                                                    onChange={e => setFormData({ ...formData, addressType: e.target.value })}
                                                    style={{ accentColor: 'var(--accent)', width: '20px', height: '20px' }}
                                                /> Work
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '0.5rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '40px', height: '40px', background: '#fff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                                        <CreditCard size={20} color="#64748b" />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1e293b' }}>Payment via Razorpay</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Secure gateway for cards, UPI & Netbanking</div>
                                    </div>
                                </div>

                                {stockIssues.length > 0 ? (
                                    <div style={{
                                        width: '100%', padding: '1.1rem', borderRadius: '14px',
                                        fontSize: '0.95rem', fontWeight: '700', marginTop: '1rem',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                        background: '#fff5f5', color: '#c53030', border: '1.5px solid #fed7d7'
                                    }}>
                                        <AlertTriangle size={18} />
                                        Cart has out-of-stock items —
                                        <Link to="/cart" style={{ color: '#c53030', textDecoration: 'underline', fontWeight: '800' }}>
                                            update your bag
                                        </Link>
                                    </div>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            width: '100%', padding: '1.1rem', borderRadius: '14px',
                                            fontSize: '1.1rem', fontWeight: '800', marginTop: '1rem',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                                            background: 'var(--accent)', color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                                            boxShadow: '0 10px 25px rgba(37, 99, 235, 0.25)', transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(37, 99, 235, 0.35)'; } }}
                                        onMouseLeave={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 25px rgba(37, 99, 235, 0.25)'; } }}
                                    >
                                        {loading ? 'Processing...' : <><Lock size={18} /> Confirm & Pay ₹{total.toLocaleString()}</>}
                                    </button>
                                )}
                            </form>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', padding: '0 2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '500' }}>
                                <ShieldCheck size={16} /> Encrypted Transmission
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '500' }}>
                                <Lock size={16} /> Verified Security
                            </div>
                        </div>
                    </div>

                    {/* Right: Summary */}
                    <div style={{ position: 'sticky', top: '100px' }}>
                        <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 20px 50px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.03)' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.2rem', fontWeight: '800', color: '#1a1a2e' }}>Order Summary</h3>

                            <div style={{ overflowY: 'auto', maxHeight: '350px', marginBottom: '2rem', paddingRight: '10px' }} className="custom-scrollbar">
                                {cart.map(item => (
                                    <div key={item.product_id} style={{ display: 'flex', gap: '15px', marginBottom: '20px', alignItems: 'center' }}>
                                        <div style={{
                                            width: '65px',
                                            height: '65px',
                                            borderRadius: '14px',
                                            overflow: 'hidden',
                                            background: '#f8fafc',
                                            flexShrink: 0,
                                            border: '1px solid #f1f5f9',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                />
                                            ) : null}
                                            <div style={{
                                                display: item.image_url ? 'none' : 'flex',
                                                fontSize: '1.8rem',
                                                color: '#cbd5e1'
                                            }}>
                                                🧸
                                            </div>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1e293b', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Qty: {item.quantity} • ₹{item.price.toLocaleString()}</div>
                                        </div>
                                        <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#1e293b' }}>₹{(item.price * item.quantity).toLocaleString()}</div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '2rem', display: 'grid', gap: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: '#64748b' }}>
                                    <span>Item Subtotal</span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>₹{subtotal.toLocaleString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: '#64748b' }}>
                                    <span>Shipping Charge</span>
                                    <span style={{ fontWeight: '700', color: '#10b981' }}>FREE</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', padding: '1.25rem', background: '#f8fafc', borderRadius: '16px' }}>
                                    <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1a1a2e' }}>Total Payable</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent)' }}>₹{total.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info */}
                        <div style={{ marginTop: '1.5rem', padding: '1rem', textAlign: 'center' }}>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.5' }}>
                                By confirming your order, you agree to our <br />
                                <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Terms of Service</span> and <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</span>.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}} />

        </div>

    );
}

export default Checkout;
