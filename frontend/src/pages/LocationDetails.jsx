import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSearch } from "../context/SearchContext";
import api from "../api/axios";
import Footer from "../components/Footer";
import { Share2, Heart, Trophy, Sparkles, MapPin, Images } from "lucide-react";

const countryMap = {
  Bali: "Indonesia",
  Japan: "Japan",
  Thailand: "Thailand",
  Korea: "South Korea",
  Vietnam: "Vietnam",
  Taiwan: "Taiwan",
};

const getRatingData = (id) => {
  const sum = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rating = (4.6 + (sum % 5) / 10).toFixed(1);
  const reviews = 8 + (sum % 40);
  return { rating, reviews };
};

function LocationDetails() {
  const { id } = useParams();
  const routerLocation = useLocation();
  const passedState = routerLocation.state || {};

  const [listing, setListing] = useState(null);
  const { checkIn, setCheckIn, checkOut, setCheckOut, guests, setGuests } =
    useSearch();
  const [message, setMessage] = useState("");
  const [reservationConfirmed, setReservationConfirmed] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/accommodations")
      .then((res) => {
        const found = res.data.find((item) => item._id === id);
        setListing(found);
      })
      .catch((err) => console.log(err));
  }, [id]);

  // covers the login redirect flow, in case the search context ever gets reset
  useEffect(() => {
    if (passedState.restoreState) {
      setCheckIn(passedState.restoreState.checkIn || "");
      setCheckOut(passedState.restoreState.checkOut || "");
      setGuests(passedState.restoreState.guests || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!listing) return <p style={{ padding: 40 }}>Loading...</p>;

  const { rating, reviews } = getRatingData(listing._id);
  const country = countryMap[listing.location] || "";
  const hostName = listing.hostName || listing.host?.username || "Host";
  const effectiveGuests = guests ? Number(guests) : 1;

  const nights =
    checkIn && checkOut
      ? Math.max(
          1,
          Math.round(
            (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const subtotal = nights * listing.price;
  const discount = listing.weeklyDiscount
    ? (subtotal * listing.weeklyDiscount) / 100
    : 0;
  const total =
    subtotal -
    discount +
    listing.cleaningFee +
    listing.serviceFee +
    listing.occupancyTaxes;

  const handleCheckInChange = (value) => {
    setCheckIn(value);
    if (checkOut && checkOut < value) {
      setCheckOut("");
    }
  };

  const handleReserve = async () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: `/listing/${id}`,
          restoreState: { checkIn, checkOut, guests },
        },
      });
      return;
    }

    if (!checkIn || !checkOut) {
      setMessage("please select check-in and check-out dates");
      return;
    }

    try {
      await api.post(
        "/reservations",
        {
          accommodation: id,
          checkIn,
          checkOut,
          guests: effectiveGuests,
          totalPrice: total,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReservationConfirmed(true);
      setMessage("");
    } catch (err) {
      setMessage("something went wrong, please try again");
    }
  };

  if (reservationConfirmed) {
    return (
      <div className="confirmation-page">
        <div className="confirmation-card">
          <h1>Congratulations, your reservation is completed!</h1>
          <p>
            Your stay at <strong>{listing.title}</strong> in {listing.location}{" "}
            is booked.
          </p>
          <p className="confirmation-dates">
            {checkIn} — {checkOut} · {effectiveGuests} guests
          </p>
          <div className="confirmation-actions">
            <Link to="/bookings" className="confirmation-btn primary">
              Manage my bookings
            </Link>
            <Link to="/" className="confirmation-btn secondary">
              Continue exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="details-page">
      <div className="details-header">
        <h1>{listing.title}</h1>
        <div className="details-header-actions">
          <button type="button">
            <Share2 size={16} /> Share
          </button>
          <button type="button">
            <Heart size={16} /> Save
          </button>
        </div>
      </div>

      <div className="gallery">
        {listing.images.slice(0, 5).map((img, i) => (
          <img
            src={img}
            alt={listing.title}
            key={i}
            className={i === 0 ? "main-img" : ""}
          />
        ))}
        {listing.images.length > 1 && (
          <button type="button" className="show-all-photos">
            <Images size={16} /> Show all photos
          </button>
        )}
      </div>

      <div className="details-body">
        <div className="details-left">
          <div className="details-summary">
            <h2>
              {listing.type} in {listing.location}
              {country ? `, ${country}` : ""}
            </h2>
            <p>
              {listing.guests} guests · {listing.bedrooms} bedrooms ·{" "}
              {listing.bedrooms} beds · {listing.bathrooms} baths
            </p>
          </div>

          <div className="details-badges">
            <div className="guest-favorite">
              <span className="badge-icon">
                <Trophy size={22} />
              </span>
              <div>
                <strong>Guest favorite</strong>
                <p>
                  One of the most loved homes on Airbnb, according to guests
                </p>
              </div>
            </div>
            <div className="rating-block">
              <strong>{rating}</strong>
              <div className="stars">★★★★★</div>
            </div>
            <div className="reviews-block">
              <strong>{reviews}</strong>
              <p>Reviews</p>
            </div>
          </div>

          <hr />

          <div className="host-row">
            {listing.hostImage ? (
              <img
                src={listing.hostImage}
                alt={hostName}
                className="host-avatar host-avatar-photo"
              />
            ) : (
              <div className="host-avatar">
                {hostName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h3>Hosted by {hostName}</h3>
              <p>Superhost · 2 years hosting</p>
            </div>
          </div>

          <hr />

          <div className="highlights">
            <div className="highlight-item">
              <MapPin size={22} />
              <div>
                <strong>Great location</strong>
                <p>Guests who stayed here loved the location.</p>
              </div>
            </div>
            <div className="highlight-item">
              <Sparkles size={22} />
              <div>
                <strong>Exceptional check-in experience</strong>
                <p>Recent guests gave the check-in process a 5-star rating.</p>
              </div>
            </div>
          </div>

          <hr />

          <div className="description-block">
            <p className={descriptionExpanded ? "" : "clamped"}>
              {listing.description}
            </p>
            <button
              type="button"
              className="show-more-btn"
              onClick={() => setDescriptionExpanded(!descriptionExpanded)}
            >
              {descriptionExpanded ? "Show less" : "Show more"}
            </button>
          </div>

          <hr />

          <h3>What this place offers</h3>
          <ul className="amenities-list">
            {listing.amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>

        <div className="booking-box">
          {nights > 0 ? (
            <p className="price-line">
              <strong>${listing.price}</strong> / night
            </p>
          ) : (
            <h3>Add dates for prices</h3>
          )}

          <label>Check-in</label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
          />

          <label>Check-out</label>
          <input
            type="date"
            min={checkIn || undefined}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
          />

          <label>Guests</label>
          <input
            type="number"
            min="1"
            max={listing.guests}
            value={effectiveGuests}
            onChange={(e) => setGuests(e.target.value)}
          />

          <button className="reserve-btn" onClick={handleReserve}>
            {nights > 0 ? "Reserve" : "Check availability"}
          </button>

          {message && <p className="booking-message">{message}</p>}

          {nights > 0 && (
            <div className="cost-breakdown">
              <div>
                <span>
                  ${listing.price} x {nights} nights
                </span>
                <span>${subtotal}</span>
              </div>
              {discount > 0 && (
                <div>
                  <span>Weekly discount</span>
                  <span>-${discount}</span>
                </div>
              )}
              <div>
                <span>Cleaning fee</span>
                <span>${listing.cleaningFee}</span>
              </div>
              <div>
                <span>Service fee</span>
                <span>${listing.serviceFee}</span>
              </div>
              <div>
                <span>Occupancy taxes and fees</span>
                <span>${listing.occupancyTaxes}</span>
              </div>
              <hr />
              <div className="total-row">
                <span>Total</span>
                <span>${total}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default LocationDetails;
