import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import App from "./App.jsx";

const API_URL = "http://127.0.0.1:5000/api";

function AuthWrapper() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const token = sessionStorage.getItem("admin_token");

      if (!token) {
        setChecking(false);
        return;
      }

      try {
        const response = await fetch(API_URL + "/auth/verify", {
          method: "GET",
          headers: {
            Authorization: "Bearer " + token
          }
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          sessionStorage.removeItem("admin_token");
          setIsAuthenticated(false);
        }
      } catch (error) {
        sessionStorage.removeItem("admin_token");
        setIsAuthenticated(false);
      } finally {
        setChecking(false);
      }
    };

    verifyToken();

    const handleUnauthorized = () => {
      sessionStorage.removeItem("admin_token");
      setIsAuthenticated(false);
    };

    window.addEventListener("admin-unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("admin-unauthorized", handleUnauthorized);
    };
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  if (checking) {
    return <div className="auth-loading">Checking authentication...</div>;
  }

  return isAuthenticated ? <App /> : <Login onLogin={handleLogin} />;
}

export default AuthWrapper;