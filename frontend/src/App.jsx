import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Location from "./pages/Location";
import LocationDetails from "./pages/LocationDetails";
import Login from "./pages/Login";
import MyBookings from "./pages/MyBookings";
import HostDashboard from "./pages/HostDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/location/:locationName" element={<Location />} />
        <Route path="/listing/:id" element={<LocationDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/host" element={<HostDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </>
  );
}

export default App;
