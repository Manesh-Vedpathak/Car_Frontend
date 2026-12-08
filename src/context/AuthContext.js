import React, { createContext, useContext, useMemo, useState } from "react";
import API from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("car_rental_user")) } catch { return null } });
  const [loading, setLoading] = useState(false);
  const login = async credentials => {
    setLoading(true);
    try {
      const { data } = await API.post("/auth/login", credentials);
      localStorage.setItem("car_rental_token", data.token);
      const profile = { id:data.userId, name:data.name, email:data.email, role:data.role };
      localStorage.setItem("car_rental_user", JSON.stringify(profile)); setUser(profile); return profile;
    } finally { setLoading(false); }
  };
  const register = async values => (await API.post("/auth/register", values)).data;
  const logout = () => { localStorage.removeItem("car_rental_token"); localStorage.removeItem("car_rental_user"); setUser(null); };
  const value = useMemo(() => ({ user, loading, login, register, logout, isAdmin:user?.role==="ADMIN" }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
