import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import api from "../api/axios";
import Footer from "../components/Footer";

function Location() {
  const { locationName } = useParams();
  const routerLocation = useLocation();
  const passedState = routerLocation.state || {};

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState("");
  const [minGuests, setMinGuests] = useState(passedState.guests || "");
  const [type, setType] = useState("");

  useEffect(() => {
    api
      .get("/accommodations")
      .then((res) => setListings(res.data))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = listings.filter((item) => {
    if (item.location !== locationName) return false;
    if (maxPrice && item.price > Number(maxPrice)) return false;
    if (minGuests && item.guests < Number(minGuests)) return false;
    if (type && item.type !== type) return false;
    return true;
  });

  return (
    <div className="location-page">
      <div className="location-heading">
        <h1>
          {filtered.length} stays in {locationName}
        </h1>
        <p>
          {passedState.checkIn && passedState.checkOut
            ? `${passedState.checkIn} — ${passedState.checkOut}`
            : "Browse available accommodations"}
        </p>
      </div>

      <div className="filter-bar">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="Entire home">Entire home</option>
          <option value="Private room">Private room</option>
        </select>

        <input
          type="number"
          placeholder="Max price per night"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        <input
          type="number"
          placeholder="Min guests"
          value={minGuests}
          onChange={(e) => setMinGuests(e.target.value)}
        />

        <button
          onClick={() => {
            setMaxPrice("");
            setMinGuests("");
            setType("");
          }}
        >
          Clear filters
        </button>
      </div>

      {loading && <p>Loading listings...</p>}

      {!loading && filtered.length === 0 && (
        <p>No listings match your filters yet.</p>
      )}

      <div className="listing-grid">
        {filtered.map((item) => (
          <Link
            to={`/listing/${item._id}`}
            key={item._id}
            className="listing-card"
            state={{
              checkIn: passedState.checkIn,
              checkOut: passedState.checkOut,
              guests: passedState.guests,
            }}
          >
            <img
              src={item.images[0] || "/images/Thailand/cover.jpeg"}
              alt={item.title}
            />
            <h3>{item.title}</h3>
            <p>
              {item.type} · {item.guests} guests
            </p>
            <p className="price">${item.price} / night</p>
          </Link>
        ))}
      </div>

      <Footer />
    </div>
  );
}

export default Location;
