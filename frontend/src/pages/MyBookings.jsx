import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Footer from "../components/Footer";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    api
      .get("/reservations/user", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBookings(res.data))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, [token]);

  const cancelBooking = async (id) => {
    try {
      await api.delete(`/reservations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(bookings.filter((b) => b._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="bookings-page">
      <h1>My Bookings</h1>

      {loading && <p>Loading your reservations...</p>}

      {!loading && bookings.length === 0 && (
        <div className="empty-bookings">
          <h2>No trips booked yet</h2>
          <p>
            Time to dust off your bags and start planning your next adventure.
          </p>
          <Link to="/" className="empty-bookings-btn">
            Start exploring
          </Link>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <img
                src={
                  booking.accommodation?.images?.[0] ||
                  "/images/Thailand/cover.jpeg"
                }
                alt={booking.accommodation?.title}
              />
              <div className="booking-info">
                <h3>{booking.accommodation?.title || "Listing unavailable"}</h3>
                <p>{booking.accommodation?.location}</p>
                <p>
                  {booking.checkIn?.slice(0, 10)} —{" "}
                  {booking.checkOut?.slice(0, 10)}
                </p>
                <p>{booking.guests} guests</p>
                <p className="price">${booking.totalPrice} total</p>
              </div>
              <button
                className="cancel-btn"
                onClick={() => cancelBooking(booking._id)}
              >
                Cancel reservation
              </button>
            </div>
          ))}
        </div>
      )}

      <Footer />
    </div>
  );
}

export default MyBookings;
