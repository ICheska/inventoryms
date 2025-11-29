import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function AddStock() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState("");

  // ============================
  // LOAD PRODUCT DETAILS
  // ============================
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

        const res = await axios.get(
          `http://localhost:5000/api/products/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        setProduct(res.data);
      } catch (err) {
        console.error("Error loading product:", err);
      }
    };

    fetchProduct();
  }, [id]);


  // ============================
  //  SUBMIT ADD STOCK
  // ============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

      const res = await axios.put(
        `http://localhost:5000/api/products/${id}/addStock`,
        { quantity: Number(quantity) }, // BODY DATA
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Backend response:", res.data);

      alert("Stock added successfully!");
      navigate("/user/products");

    } catch (error) {
      console.log("Error adding stock:", error.response || error);
      alert("Failed to add stock");
    }
  };

  if (!product) return <p>Loading...</p>;

  return (
    <div className="user-page">
      <h2>Add Stock for {product.name}</h2>

      <form onSubmit={handleSubmit}>
        <label>Quantity Received</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />

        <button type="submit">Save</button>
      </form>
    </div>
  );
}
