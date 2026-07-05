import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Footer from "../components/Footer";

function AdminDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
    }
  }, [user, navigate]);

  const loadListings = () => {
    api.get("/accommodations").then((res) => setListings(res.data));
  };

  const loadReservations = () => {
    api
      .get("/reservations", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setReservations(res.data));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    loadListings();
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || user.role !== "admin") return null;

  const handleDeleteListing = async (id) => {
    await api.delete(`/accommodations/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    loadListings();
  };

  const handleDeleteReservation = async (id) => {
    await api.delete(`/reservations/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    loadReservations();
  };

  return (
    <div className="dashboard-page">
      <h1>Admin Dashboard</h1>

      <h2>All Listings</h2>
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Location</th>
            <th>Host</th>
            <th>Price</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => (
            <tr key={listing._id}>
              <td>{listing.title}</td>
              <td>{listing.location}</td>
              <td>{listing.host?.username}</td>
              <td>${listing.price}</td>
              <td>
                <button
                  type="button"
                  onClick={() => handleDeleteListing(listing._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>All Reservations</h2>
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Property</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((r) => (
            <tr key={r._id}>
              <td>{r.user?.username}</td>
              <td>{r.accommodation?.title}</td>
              <td>{new Date(r.checkIn).toLocaleDateString()}</td>
              <td>{new Date(r.checkOut).toLocaleDateString()}</td>
              <td>${r.totalPrice}</td>
              <td>
                <button
                  type="button"
                  onClick={() => handleDeleteReservation(r._id)}
                >
                  Cancel
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Footer />
    </div>
  );
}

export default AdminDashboard;
