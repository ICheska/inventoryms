import { useEffect, useState } from "react";
import axios from "axios";

export default function UserStockMovements() {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovements = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/stocks/user-movements",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("RESPONSE FROM BACKEND:", res.data);
        setMovements(res.data);
      } catch (error) {
        console.error("Error loading stock movements:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovements();
  }, []);

  if (loading) return <p className="text-center mt-4">Loading...</p>;

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">📦 My Stock Movements</h2>

      {movements.length === 0 ? (
        <p>No stock movements yet.</p>
      ) : (
        <div className="table-responsive shadow-sm">
          <table className="table table-striped table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Type</th>
              </tr>
            </thead>

            <tbody>
              {Array.isArray(movements) && movements.length > 0 ? (
                movements.map((move) => (
                  <tr key={move._id}>
                   <td>
  {move.date ? new Date(move.date).toLocaleString() : "—"}
</td>


                    <td>{move.product?.name || "Unknown Product"}</td>

                    <td>{move.quantity}</td>

                    <td>
                      <span
                        className={
                          move.type === "IN"
                            ? "badge bg-success"
                            : "badge bg-danger"
                        }
                      >
                        {move.type === "IN" ? "Added" : "Removed"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-3">
                    No stock movements found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
