import { useState, useEffect } from "react";
import axios from "axios";
import RetailerSignup from "../Auth/RetailerSignup";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [retailers, setRetailers] = useState([]);
  const [newRetailer, setNewRetailer] = useState({
    email: "",
    password: "",
    type: "ELEC",
    address: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:3000/api/admin/stats",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStats(response.data);
    } catch (err) {
      setError("Failed to fetch stats");
    }
  };

  const handleRetailerSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:3000/api/admin/retailers",
        newRetailer,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNewRetailer({
        email: "",
        password: "",
        type: "ELEC",
        address: "",
      });

      fetchStats();
    } catch (err) {
      setError("Failed to create retailer");
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {/* Stats Display */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="border p-4 rounded shadow">
            <h3 className="font-semibold">Total Requests</h3>
            <p>{stats.totalRequests}</p>
          </div>
          <div className="border p-4 rounded shadow">
            <h3 className="font-semibold">Total Retailers</h3>
            <p>{stats.totalRetailers}</p>
          </div>
          <div className="border p-4 rounded shadow">
            <h3 className="font-semibold">Active Retailers</h3>
            <p>{stats.activeRetailers}</p>
          </div>
        </div>
      )}

      {/* Retailer Registration Form */}
      <RetailerSignup />
    </div>
  );
}

export default AdminDashboard;
