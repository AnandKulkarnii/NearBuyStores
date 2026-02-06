// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
// } from "react-router-dom";
// import Login from "./components/Auth/Login";
// import Signup from "./components/Auth/Signup";
// import Logout from "./components/Auth/Logout";
// import CustomerDashboard from "./components/Dashboard/CustomerDashboard";
// import RetailerDashboard from "./components/Dashboard/RetailerDashboard";
// import AdminDashboard from "./components/Dashboard/AdminDashboard";
// import ProtectedRoute from "./components/ProtectedRoute";
// import Home from "./components/Home/Home";
// import ResetPassword from "./components/Auth/ResetPassword";

// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<Home />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/logout" element={<Logout />} />
//         {/* <Route path="/reset-password/:token" element={<ResetPassword />} /> */}
//         {/* Protected Routes */}
//         <Route
//           path="/dashboard/customer"
//           element={
//             <ProtectedRoute
//               element={<CustomerDashboard />}
//               allowedRoles={["CUSTOMER"]}
//             />
//           }
//         />
//         <Route
//           path="/dashboard/retailer"
//           element={
//             <ProtectedRoute
//               element={<RetailerDashboard />}
//               allowedRoles={["RETAILER"]}
//             />
//           }
//         />
//         <Route
//           path="/dashboard/admin"
//           element={
//             <ProtectedRoute
//               element={<AdminDashboard />}
//               allowedRoles={["ADMIN"]}
//             />
//           }
//         />

//         {/* Catch-All Route */}
//         <Route path="*" element={<Navigate to="/login" />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";
import Logout from "./components/Auth/Logout";
import CustomerDashboard from "./components/Dashboard/CustomerDashboard";
import RetailerDashboard from "./components/Dashboard/RetailerDashboard";
import AdminDashboard from "./components/Dashboard/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./components/Home/Home";
import ResetPassword from "./components/Auth/ResetPassword";
import RetailerProducts from "./components/Customer/RetailerProducts"; // Add this import

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/logout" element={<Logout />} />
        {/* <Route path="/reset-password/:token" element={<ResetPassword />} /> */}

        {/* Protected Routes */}
        <Route
          path="/dashboard/customer"
          element={
            <ProtectedRoute
              element={<CustomerDashboard />}
              allowedRoles={["CUSTOMER"]}
            />
          }
        />
        <Route
          path="/dashboard/retailer"
          element={
            <ProtectedRoute
              element={<RetailerDashboard />}
              allowedRoles={["RETAILER"]}
            />
          }
        />
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute
              element={<AdminDashboard />}
              allowedRoles={["ADMIN"]}
            />
          }
        />

        {/* Add the new retailer products route */}
        <Route
          path="/retailer/:retailerId/:retailerName"
          element={
            <ProtectedRoute
              element={<RetailerProducts />}
              allowedRoles={["CUSTOMER"]}
            />
          }
        />

        {/* Catch-All Route */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
