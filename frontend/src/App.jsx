import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import ProductList from './components/ProductList'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import StaffPanelPage from './pages/StaffPanelPage'
import CourierDashboard from './pages/CourierDashboard'
import MyOrders from './pages/MyOrders'
import ProductDetails from './pages/ProductDetails'
import Profile from './pages/Profile'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { CartProvider } from './context/CartContext'

function App() {
    return (
        <div className="App">
            <NotificationProvider>
                <AuthProvider>
                    <CartProvider>
                        <Router>
                            <Navbar />
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/products" element={<ProductList />} />
                                <Route path="/category/:categoryName" element={<ProductList />} />
                                <Route path="/product/:id" element={<ProductDetails />} />
                                <Route path="/cart" element={<Cart />} />
                                <Route path="/checkout" element={<Checkout />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/admin" element={<AdminDashboard />} />
                                <Route path="/staff" element={<StaffPanelPage />} />
                                <Route path="/courier" element={<CourierDashboard />} />
                                <Route path="/my-orders" element={<MyOrders />} />
                                <Route path="/profile" element={<Profile />} />
                                {/* Dashboards will be added next */}
                            </Routes>
                        </Router>
                    </CartProvider>
                </AuthProvider>
            </NotificationProvider>
        </div>
    )
}

export default App
