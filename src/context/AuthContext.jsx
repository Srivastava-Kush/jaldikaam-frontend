import { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    await api
      .get("/auth/me")
      .then((response) => {
        setUser(response.data);
      })
      .catch((error) => {
        console.error("Auth check failed:", error);
        localStorage.removeItem("token");
        setUser(null);
      });
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        await fetchUser();
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, ...userData } = response.data;
      localStorage.setItem("token", token);
      setUser(userData);
      toast.success("Logged in successfully!");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      const { token, ...newUserData } = response.data;
      localStorage.setItem("token", token);
      setUser(newUserData);
      toast.success("Registration successful!");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    setUser(null);
  };

  // Re-fetch user data from server (used after profile update)
  const refreshUser = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      await fetchUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, loading, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};
