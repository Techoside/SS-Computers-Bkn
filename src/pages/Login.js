import React, { useState } from "react";
import { Container, Card, Form, Button, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./Login.css";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const showToast = (message, type = "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!email || !password) {
      showToast("Please enter both email and password", "error");
      return;
    }

    if (!email.includes("@")) {
      showToast("Please enter a valid email address", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(getApiUrl(API_ENDPOINTS.LOGIN), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (data.success === true) {
        // Check if user role is admin
        if (data.user && data.user.role === "admin") {
          // Calculate token expiration time (24 hours from now)
          const expirationTime = new Date().getTime() + 24 * 60 * 60 * 1000; // 24 hours in milliseconds

          // Store authentication data
          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("tokenExpiration", expirationTime.toString());
          if (data.token) {
            localStorage.setItem("token", data.token);
          }

          // Show success toast
          showToast("Login successful! Redirecting...", "success");

          // Call onLogin callback if provided
          if (onLogin) {
            onLogin(data.user);
          }

          // Navigate to dashboard after a short delay
          setTimeout(() => {
            navigate("/dashboard");
          }, 500);
        } else {
          showToast("Access Denied: Admin privileges required", "error");
        }
      } else {
        showToast(data.message || "Invalid email or password", "error");
      }
    } catch (err) {
      console.error("Login error:", err);
      showToast(
        "Network error. Please check your connection and try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      <div className="login-page">
        <Container>
          <Card className="login-card shadow-lg">
            <Card.Body className="p-4 p-md-5">
              {/* Logo and Title */}
              <div className="text-center mb-4">
                <div className="login-logo mb-3">
                  <i className="fas fa-desktop"></i>
                </div>
                <h2 className="login-title mb-2">SS Computer</h2>
                <p className="login-subtitle">Administrator Access Portal</p>
              </div>

              {/* Login Form */}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>
                    <i className="fas fa-envelope me-2"></i>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="email"
                    className="login-input"
                    autoFocus
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>
                    <i className="fas fa-lock me-2"></i>
                    Password
                  </Form.Label>
                  <div className="password-input-wrapper">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="current-password"
                      className="login-input password-field"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={loading}
                      tabIndex={-1}
                    >
                      <i
                        className={`fas ${
                          showPassword ? "fa-eye-slash" : "fa-eye"
                        }`}
                      ></i>
                    </button>
                  </div>
                </Form.Group>

                <Form.Group className="mb-4" controlId="remember">
                  <Form.Check
                    type="checkbox"
                    label="Remember me"
                    disabled={loading}
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 login-btn"
                  disabled={loading || !email || !password}
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sign-in-alt me-2"></i>
                      Login to Dashboard
                    </>
                  )}
                </Button>
              </Form>

              {/* Additional Links */}
              <div className="text-center mt-4">
                <a href="#forgot-password" className="text-muted small">
                  Forgot Password?
                </a>
              </div>
            </Card.Body>
          </Card>

          {/* Footer */}
          <div className="login-footer">
            <p>
              &copy; {new Date().getFullYear()} SS Computer. All rights
              reserved.
            </p>
          </div>
        </Container>
      </div>
    </>
  );
};

export default Login;
