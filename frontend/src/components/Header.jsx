import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSearch } from "../context/SearchContext";
import api from "../api/axios";
import {
  Search,
  Menu,
  CircleUserRound,
  Globe,
  HelpCircle,
  Home as HomeIcon,
  Gift,
  Users,
  LogIn,
  LogOut,
  Check,
  X,
  MapPin,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import airbnbLogo from "../assets/Airbnb_Symbol_0.svg";

const currencies = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [currency, setCurrency] = useState(currencies[0]);
  const {
    destination,
    setDestination,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    guests,
    setGuests,
    clearSearch,
  } = useSearch();
  const [allCities, setAllCities] = useState([]);
  const [activeField, setActiveField] = useState(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [modalStep, setModalStep] = useState("where");
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const searchBarRef = useRef(null);

  useEffect(() => {
    api
      .get("/accommodations")
      .then((res) => {
        const cities = [...new Set(res.data.map((item) => item.location))];
        setAllCities(cities);
      })
      .catch((err) => console.log(err));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
        setActiveField(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCities = allCities.filter((city) =>
    city.toLowerCase().includes(destination.toLowerCase())
  );

  const handleClearSearch = () => {
    clearSearch();
    setActiveField(null);
    setModalStep("where");
  };

  const closeMobileSearch = () => {
    setMobileSearchOpen(false);
    setModalStep("where");
  };

  const openMobileSearch = () => {
    setMobileSearchOpen(true);
    setModalStep("where");
  };

  const runSearch = () => {
    if (!destination) {
      setModalStep("where");
      setActiveField("where");
      return;
    }

    setActiveField(null);
    setMobileSearchOpen(false);
    navigate(`/location/${destination}`, {
      state: { checkIn, checkOut, guests },
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch();
  };

  const selectCity = (city) => {
    setDestination(city);
    setActiveField("checkin");
  };

  const selectCityMobile = (city) => {
    setDestination(city);
    setModalStep("when");
  };

  const handleCheckInChange = (value) => {
    setCheckIn(value);
    if (checkOut && checkOut < value) {
      setCheckOut("");
    }
    setActiveField("checkout");
  };

  const handleCheckInChangeMobile = (value) => {
    setCheckIn(value);
    if (checkOut && checkOut < value) {
      setCheckOut("");
    }
  };

  return (
    <header className="site-header">
      <div className="header-top">
        <Link to="/" className="logo">
          <img src={airbnbLogo} alt="airbnb" className="logo-icon" />
          <span className="logo-text">airbnb</span>
        </Link>

        <nav className="header-tabs">
          <button className="tab active">Places to stay</button>
          <button className="tab">Experiences</button>
          <button className="tab">Online Experiences</button>
        </nav>

        <div className="header-right">
          {!user && (
            <Link to="/login" className="host-link">
              Become a Host
            </Link>
          )}
          {user && <span className="host-link">Hi, {user.username}</span>}

          <div className="menu-wrapper">
            <button
              className="icon-btn"
              onClick={() => setCurrencyOpen(!currencyOpen)}
            >
              <Globe size={18} />
              <span className="currency-label">{currency.symbol}</span>
            </button>

            {currencyOpen && (
              <div className="dropdown-menu currency-dropdown">
                {currencies.map((c) => (
                  <button
                    key={c.code}
                    className="dropdown-item"
                    onClick={() => {
                      setCurrency(c);
                      setCurrencyOpen(false);
                    }}
                  >
                    <span className="currency-symbol">{c.symbol}</span>
                    <span>{c.label}</span>
                    {currency.code === c.code && (
                      <Check size={16} className="check-icon" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="menu-wrapper">
            <div
              className="profile-icon"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu size={18} />
              <CircleUserRound size={26} />
            </div>

            {menuOpen && (
              <div className="dropdown-menu">
                {!user && (
                  <>
                    <button className="dropdown-item">
                      <HelpCircle size={18} />
                      <span>Help Center</span>
                    </button>
                    <Link
                      to="/login"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <HomeIcon size={18} />
                      <span>Become a host</span>
                    </Link>
                    <button className="dropdown-item">
                      <Gift size={18} />
                      <span>Refer a Host</span>
                    </button>
                    <button className="dropdown-item">
                      <Users size={18} />
                      <span>Find a co-host</span>
                    </button>
                    <hr />
                    <Link
                      to="/login"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <LogIn size={18} />
                      <span>Log in or sign up</span>
                    </Link>
                  </>
                )}

                {user && (
                  <>
                    <Link
                      to="/bookings"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <BookOpen size={18} />
                      <span>My Bookings</span>
                    </Link>
                    {(user.role === "host" || user.role === "admin") && (
                      <Link
                        to="/host"
                        className="dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <LayoutDashboard size={18} />
                        <span>Host Dashboard</span>
                      </Link>
                    )}
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        className="dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <ShieldCheck size={18} />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <button className="dropdown-item">
                      <HelpCircle size={18} />
                      <span>Help Center</span>
                    </button>
                    <Link
                      to="/login"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <HomeIcon size={18} />
                      <span>Become a host</span>
                    </Link>
                    <hr />
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                    >
                      <LogOut size={18} />
                      <span>Log out</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <button className="mobile-search-pill" onClick={openMobileSearch}>
        <Search size={16} />
        <span>{destination || "Start your search"}</span>
      </button>

      <form
        className="search-bar desktop-only-bar"
        onSubmit={handleSearch}
        ref={searchBarRef}
      >
        <div
          className={`search-field ${
            activeField === "where" ? "is-active" : ""
          }`}
          onClick={() => setActiveField("where")}
        >
          <label>Where</label>
          {activeField === "where" ? (
            <input
              type="text"
              placeholder="Search destinations"
              autoFocus
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          ) : (
            <span className="field-value">
              {destination || "Search destinations"}
            </span>
          )}

          {activeField === "where" && filteredCities.length > 0 && (
            <div className="city-dropdown">
              {filteredCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  className="city-option"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectCity(city);
                  }}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="search-divider" />

        <div
          className={`search-field ${
            activeField === "checkin" ? "is-active" : ""
          }`}
          onClick={() => setActiveField("checkin")}
        >
          <label>Check in</label>
          {activeField === "checkin" ? (
            <input
              type="date"
              autoFocus
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
            />
          ) : (
            <span className="field-value">{checkIn || "Add dates"}</span>
          )}
        </div>

        <span className="search-divider" />

        <div
          className={`search-field ${
            activeField === "checkout" ? "is-active" : ""
          }`}
          onClick={() => setActiveField("checkout")}
        >
          <label>Check out</label>
          {activeField === "checkout" ? (
            <input
              type="date"
              autoFocus
              min={checkIn || undefined}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setActiveField("guests");
              }}
            />
          ) : (
            <span className="field-value">{checkOut || "Add dates"}</span>
          )}
        </div>

        <span className="search-divider" />

        <div
          className={`search-field ${
            activeField === "guests" ? "is-active" : ""
          }`}
          onClick={() => setActiveField("guests")}
        >
          <label>Who</label>
          {activeField === "guests" ? (
            <input
              type="number"
              min="1"
              autoFocus
              placeholder="Add guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            />
          ) : (
            <span className="field-value">
              {guests ? `${guests} guests` : "Add guests"}
            </span>
          )}
        </div>

        <button type="submit" className="search-btn">
          <Search size={16} color="white" />
        </button>
      </form>

      {mobileSearchOpen && (
        <div className="mobile-search-modal">
          <div className="modal-top">
            <button className="modal-close" onClick={closeMobileSearch}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body">
            <div className="modal-section">
              {modalStep === "where" ? (
                <>
                  <h2>Where?</h2>
                  <div className="modal-search-input">
                    <Search size={18} />
                    <input
                      type="text"
                      placeholder="Search destinations"
                      autoFocus
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </div>
                  <p className="suggested-label">Suggested destinations</p>
                  <div className="suggested-list">
                    {filteredCities.map((city) => (
                      <button
                        key={city}
                        type="button"
                        className="suggested-item"
                        onClick={() => selectCityMobile(city)}
                      >
                        <span className="suggested-icon">
                          <MapPin size={18} />
                        </span>
                        <span className="suggested-text">{city}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button
                  className="modal-row"
                  onClick={() => setModalStep("where")}
                >
                  <span>Where</span>
                  <span className="modal-row-value">
                    {destination || "Add destination"}
                  </span>
                </button>
              )}
            </div>

            <div className="modal-section">
              {modalStep === "when" ? (
                <>
                  <h2>When?</h2>
                  <div className="modal-dates">
                    <div className="modal-date-field">
                      <label>Check in</label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) =>
                          handleCheckInChangeMobile(e.target.value)
                        }
                      />
                    </div>
                    <div className="modal-date-field">
                      <label>Check out</label>
                      <input
                        type="date"
                        min={checkIn || undefined}
                        value={checkOut}
                        onChange={(e) => {
                          setCheckOut(e.target.value);
                          setModalStep("who");
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <button
                  className="modal-row"
                  onClick={() => setModalStep("when")}
                >
                  <span>When</span>
                  <span className="modal-row-value">
                    {checkIn && checkOut
                      ? `${checkIn} - ${checkOut}`
                      : "Add dates"}
                  </span>
                </button>
              )}
            </div>

            <div className="modal-section">
              {modalStep === "who" ? (
                <>
                  <h2>Who?</h2>
                  <input
                    type="number"
                    min="1"
                    placeholder="Add guests"
                    className="modal-guests-input"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                  />
                </>
              ) : (
                <button
                  className="modal-row"
                  onClick={() => setModalStep("who")}
                >
                  <span>Who</span>
                  <span className="modal-row-value">
                    {guests ? `${guests} guests` : "Add guests"}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button className="modal-clear" onClick={handleClearSearch}>
              Clear all
            </button>
            <button className="modal-search-btn" onClick={runSearch}>
              <Search size={16} />
              <span>Search</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
