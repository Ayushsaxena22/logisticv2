import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './Components/Navbar';
import ProtectedRoute from './Components/ProtectedRoute';

import Login from './Pages/Login';
import Signup from './Pages/Signup';
import ForgotPassword from './Pages/ForgotPassword';
import ResetPassword from './Pages/ResetPassword';
import CustomerDashboard from './Pages/CustomerDashboard';
import AdminDashboard from './Pages/AdminDashboard';
import DriverDashboard from './Pages/DriverDashboard';
import Track from './Pages/Track';
import Status from './Pages/Status';
import History from './Pages/History';
import Profile from './Pages/Profile';
import About from './Pages/About';
import Contact from './Pages/Contact';
import Career from './Pages/Career';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/career" element={<Career />} />

          <Route path="/customer-dashboard" element={
            <ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>
          } />
          <Route path="/customer/track/:id" element={
            <ProtectedRoute allowedRoles={['customer']}><Track /></ProtectedRoute>
          } />
          <Route path="/customer/status/:id" element={
            <ProtectedRoute allowedRoles={['customer']}><Status /></ProtectedRoute>
          } />
          <Route path="/customer/history/:id" element={
            <ProtectedRoute allowedRoles={['customer']}><History /></ProtectedRoute>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/driver-dashboard" element={
            <ProtectedRoute allowedRoles={['driver']}><DriverDashboard /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={['customer', 'driver', 'admin']}><Profile /></ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;