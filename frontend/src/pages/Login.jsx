import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

function Login() {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || "/";
  const restoreState = location.state?.restoreState;

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
  };

  const goToRedirect = (loggedInUser) => {
    if (restoreState) {
      navigate(redirectTo, { state: restoreState });
    } else if (!location.state?.from && loggedInUser.role === "admin") {
      navigate("/admin");
    } else if (!location.state?.from && loggedInUser.role === "host") {
      navigate("/host");
    } else {
      navigate(redirectTo);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/users/login", { email, password });
      login(res.data.user, res.data.token);
      goToRedirect(res.data.user);
    } catch (err) {
      setError("invalid email or password");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("password must be at least 6 characters");
      return;
    }

    try {
      await api.post("/users/register", {
        username,
        email,
        password,
        role: "user",
      });
      const res = await api.post("/users/login", { email, password });
      login(res.data.user, res.data.token);
      goToRedirect(res.data.user);
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("something went wrong, please try again");
      }
    }
  };

  return (
    <div className="login-page">
      <div className="login-form">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Log in
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Sign up
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="auth-form">
            <h1>Welcome back</h1>
            {error && <p className="error-text">{error}</p>}
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">Log in</button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <h1>Create your account</h1>
            {error && <p className="error-text">{error}</p>}
            <label>Full name</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
            <button type="submit">Sign up</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
