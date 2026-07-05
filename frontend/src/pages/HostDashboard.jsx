import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Footer from "../components/Footer";

const emptyForm = {
  title: "",
  location: "",
  description: "",
  type: "",
  bedrooms: 1,
  bathrooms: 1,
  guests: 1,
  price: 0,
  amenities: "",
  images: "",
  weeklyDiscount: 0,
  cleaningFee: 0,
  serviceFee: 0,
  occupancyTaxes: 0,
};

function HostDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("listings");
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user || (user.role !== "host" && user.role !== "admin")) {
      navigate("/");
    }
  }, [user, navigate]);

  const loadListings = () => {
    api.get("/accommodations").then((res) => {
      setListings(res.data.filter((a) => a.host?._id === user.id));
    });
  };

  const loadReservations = () => {
    api
      .get("/reservations/host", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setReservations(res.data));
  };

  useEffect(() => {
    if (!user) return;
    loadListings();
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || (user.role !== "host" && user.role !== "admin")) return null;

  const handleFormChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const startEdit = (listing) => {
    setEditingId(listing._id);
    setForm({
      title: listing.title,
      location: listing.location,
      description: listing.description,
      type: listing.type,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms,
      guests: listing.guests,
      price: listing.price,
      amenities: listing.amenities.join(", "),
      images: listing.images.join(", "),
      weeklyDiscount: listing.weeklyDiscount,
      cleaningFee: listing.cleaningFee,
      serviceFee: listing.serviceFee,
      occupancyTaxes: listing.occupancyTaxes,
    });
    setTab("add");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const payload = {
      ...form,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      guests: Number(form.guests),
      price: Number(form.price),
      weeklyDiscount: Number(form.weeklyDiscount),
      cleaningFee: Number(form.cleaningFee),
      serviceFee: Number(form.serviceFee),
      occupancyTaxes: Number(form.occupancyTaxes),
      amenities: form.amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      images: form.images
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/accommodations/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await api.post("/accommodations", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      cancelEdit();
      setTab("listings");
      loadListings();
    } catch (err) {
      setMessage(err.response?.data?.message || "something went wrong");
    }
  };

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
      <h1>Host Dashboard</h1>

      <div className="dashboard-tabs">
        <button
          type="button"
          className={`auth-tab ${tab === "listings" ? "active" : ""}`}
          onClick={() => setTab("listings")}
        >
          My Listings
        </button>
        <button
          type="button"
          className={`auth-tab ${tab === "add" ? "active" : ""}`}
          onClick={() => {
            cancelEdit();
            setTab("add");
          }}
        >
          {editingId ? "Edit Listing" : "Add Listing"}
        </button>
        <button
          type="button"
          className={`auth-tab ${tab === "reservations" ? "active" : ""}`}
          onClick={() => setTab("reservations")}
        >
          Reservations
        </button>
      </div>

      {tab === "listings" && (
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Price</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => (
              <tr key={listing._id}>
                <td>{listing.title}</td>
                <td>{listing.location}</td>
                <td>${listing.price}</td>
                <td>
                  <button type="button" onClick={() => startEdit(listing)}>
                    Edit
                  </button>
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
      )}

      {tab === "add" && (
        <form onSubmit={handleSubmit} className="auth-form">
          {message && <p className="error-text">{message}</p>}

          <label>Title</label>
          <input
            value={form.title}
            onChange={(e) => handleFormChange("title", e.target.value)}
            required
          />

          <label>Location</label>
          <input
            value={form.location}
            onChange={(e) => handleFormChange("location", e.target.value)}
            required
          />

          <label>Description</label>
          <input
            value={form.description}
            onChange={(e) => handleFormChange("description", e.target.value)}
            required
          />

          <label>Type</label>
          <input
            value={form.type}
            onChange={(e) => handleFormChange("type", e.target.value)}
            required
          />

          <label>Bedrooms</label>
          <input
            type="number"
            min="1"
            value={form.bedrooms}
            onChange={(e) => handleFormChange("bedrooms", e.target.value)}
          />

          <label>Bathrooms</label>
          <input
            type="number"
            min="1"
            value={form.bathrooms}
            onChange={(e) => handleFormChange("bathrooms", e.target.value)}
          />

          <label>Guests</label>
          <input
            type="number"
            min="1"
            value={form.guests}
            onChange={(e) => handleFormChange("guests", e.target.value)}
          />

          <label>Price per night</label>
          <input
            type="number"
            min="0"
            value={form.price}
            onChange={(e) => handleFormChange("price", e.target.value)}
          />

          <label>Amenities (comma separated)</label>
          <input
            value={form.amenities}
            onChange={(e) => handleFormChange("amenities", e.target.value)}
            placeholder="wifi, kitchen, free parking"
          />

          <label>Image URLs (comma separated)</label>
          <input
            value={form.images}
            onChange={(e) => handleFormChange("images", e.target.value)}
            placeholder="/images/Bali/listing-1/cover.jpeg"
          />

          <label>Weekly discount (%)</label>
          <input
            type="number"
            min="0"
            value={form.weeklyDiscount}
            onChange={(e) =>
              handleFormChange("weeklyDiscount", e.target.value)
            }
          />

          <label>Cleaning fee</label>
          <input
            type="number"
            min="0"
            value={form.cleaningFee}
            onChange={(e) => handleFormChange("cleaningFee", e.target.value)}
          />

          <label>Service fee</label>
          <input
            type="number"
            min="0"
            value={form.serviceFee}
            onChange={(e) => handleFormChange("serviceFee", e.target.value)}
          />

          <label>Occupancy taxes</label>
          <input
            type="number"
            min="0"
            value={form.occupancyTaxes}
            onChange={(e) =>
              handleFormChange("occupancyTaxes", e.target.value)
            }
          />

          <button type="submit" className="reserve-btn">
            {editingId ? "Save changes" : "Add listing"}
          </button>
        </form>
      )}

      {tab === "reservations" && (
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Property</th>
              <th>Check-in</th>
              <th>Check-out</th>
              <th>Guests</th>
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
                <td>{r.guests}</td>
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
      )}

      <Footer />
    </div>
  );
}

export default HostDashboard;
