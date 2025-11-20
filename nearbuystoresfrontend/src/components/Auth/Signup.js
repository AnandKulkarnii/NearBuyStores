import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState("CUSTOMER"); // Default role
  const [type, setType] = useState("ELEC"); // Default role
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/auth/signup", {
        email,
        password,
        role,
        type,
        address,
      });
      navigate("/login");
    } catch (err) {
      setError("Error signing up");
    }
  };

  return (
    <div>
      <h2>Signup</h2>
      {error && <p>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="address with pincode"
          required
        />{" "}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="CUSTOMER">Customer</option>
          <option value="RETAILER">Retailer</option>
          <option value="ADMIN">Admin</option>
        </select>
        {role && (
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="ELEC">ELECTRONICS</option>
            <option value="MOBILE">MOBILE</option>
            <option value="SPORT">SPORTS</option>
          </select>
        )}
        <button type="submit">Signup</button>
      </form>
    </div>
  );
}

export default Signup;
