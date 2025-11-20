import { useState } from "react";
import axios from "axios";

function ProductRequestForm() {
  const [product, setProduct] = useState("");
  const [type, setType] = useState("ELEC");
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("productName", product);
      formData.append("status", "pending");
      formData.append("type", type);
      if (image) {
        formData.append("image", image);
      }

      await axios.post("http://localhost:3000/api/requests", formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        },
      });

      setProduct("");
      setType("ELEC");
      setImage(null);
      alert("Request submitted");
      formData.delete();
    } catch (err) {
      setError("Failed to submit request");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <h2 className="text-xl font-bold">Request a Product</h2>
      {error && <p className="text-red-500">{error}</p>}
      <div>
        <input
          type="text"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="Product Name"
          required
          className="w-full px-3 py-2 border rounded"
        />
      </div>
      <div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full px-3 py-2 border rounded"
        >
          <option value="ELEC">ELECTRONICS</option>
          <option value="MOBILE">MOBILE</option>
          <option value="SPORTS">SPORTS</option>
        </select>
      </div>
      <div>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="w-full px-3 py-2 border rounded"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-blue-500 text-white px-4 py-2 rounded"
      >
        Request
      </button>
    </form>
  );
}

export default ProductRequestForm;