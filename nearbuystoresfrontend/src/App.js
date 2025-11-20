import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Logout from './components/Auth/Logout';
import CustomerDashboard from './components/Dashboard/CustomerDashboard';
import RetailerDashboard from './components/Dashboard/RetailerDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/logout" element={<Logout />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard/customer"
          element={<ProtectedRoute element={<CustomerDashboard />} allowedRoles={['CUSTOMER']} />}
        />
        <Route
          path="/dashboard/retailer"
          element={<ProtectedRoute element={<RetailerDashboard />} allowedRoles={['RETAILER']} />}
        />

        {/* Catch-All Route */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
