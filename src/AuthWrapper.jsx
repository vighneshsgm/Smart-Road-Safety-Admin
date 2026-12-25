
import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import App from "./App.jsx";

const API_URL = "http://127.0.0.1:5000/api";

function AuthWrapper() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const verifyToken = async () => {
      const token = sessionStorage.getItem("admin_token");

      if (!token) {
        setChecking(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/verify`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!isMounted) return;

        if (response.ok) {
          setIsAuthenticated(true);
          setConnectionError("");
        } else if (response.status === 401) {
          sessionStorage.removeItem("admin_token");
          setIsAuthenticated(false);
        } else {
          setConnectionError("Unable to verify session. Please try again.");
        }
      } catch {
        if (isMounted) {
          setConnectionError(
            "Server connection failed. Please check your backend."
          );
        }
      } finally {
        if (isMounted) {
          setChecking(false);
        }
      }
    };

    const handleUnauthorized = () => {
      sessionStorage.removeItem("admin_token");
      setIsAuthenticated(false);
    };

    window.addEventListener("admin-unauthorized", handleUnauthorized);

    verifyToken();

    return () => {
      isMounted = false;
      window.removeEventListener(
        "admin-unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  const handleLogin = () => {
    setConnectionError("");
    setIsAuthenticated(true);
  };

  if (checking) {
    return <div className="auth-loading">Checking authentication...</div>;
  }

  if (connectionError && !isAuthenticated) {
    return (
      <div className="auth-loading">
        {connectionError}
      </div>
    );
  }

  return isAuthenticated ? <App /> : <Login onLogin={handleLogin} />;
}

export default AuthWrapper;
