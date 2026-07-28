import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastCtx } from "./context/ToastContext";
import { useToast, ToastRenderer } from "./hooks/useToast";

import AdminApp from "./App.jsx";

import CustomerApp from "./customer/CustomerApp.jsx";
import ProtectedRoute from "./customer/components/ProtectedRoute.jsx";
import Login from "./customer/pages/Login.jsx";
import Signup from "./customer/pages/Signup.jsx";
import Home from "./customer/pages/Home.jsx";
import BookStation from "./customer/pages/BookStation.jsx";
import MyBookings from "./customer/pages/MyBookings.jsx";
import OrderMenu from "./customer/pages/OrderMenu.jsx";
import Membership from "./customer/pages/Membership.jsx";
import Profile from "./customer/pages/Profile.jsx";
import About from "./customer/pages/About.jsx";
import Contact from "./customer/pages/Contact.jsx";

export default function AppRouter() {
  const { toasts, addToast } = useToast();

  return (
    <AuthProvider>
      <CartProvider>
        <ToastCtx.Provider value={addToast}>
        <Routes>
          {/* Customer auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Customer panel (Public layout shell and Home page) */}
          <Route path="/" element={<CustomerApp />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />

            {/* Protected customer pages (requires login) */}
            <Route element={<ProtectedRoute allowedRoles={["customer", "staff", "admin"]} />}>
              <Route path="book" element={<BookStation />} />
              <Route path="bookings" element={<MyBookings />} />
              <Route path="menu" element={<OrderMenu />} />
              <Route path="membership" element={<Membership />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Admin panel (protected for staff/admins only) */}
          <Route element={<ProtectedRoute allowedRoles={["staff", "admin"]} />}>
            <Route path="/admin/*" element={<AdminApp />} />
          </Route>
        </Routes>
        <ToastRenderer toasts={toasts} />
        </ToastCtx.Provider>
      </CartProvider>
    </AuthProvider>
  );
}
