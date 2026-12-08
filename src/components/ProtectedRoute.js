import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function ProtectedRoute({ admin=false }) {
 const { user }=useAuth(); const location=useLocation();
 if(!user) return <Navigate to="/login" replace state={{from:location}}/>;
 if(admin && user.role!=="ADMIN") return <Navigate to="/dashboard" replace/>;
 if(!admin && user.role==="ADMIN") return <Navigate to="/admin/dashboard" replace/>;
 return <Outlet/>;
}
