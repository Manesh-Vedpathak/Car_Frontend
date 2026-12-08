import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Cars from "./pages/Cars";
import CarDetails from "./pages/CarDetails";
import Booking from "./pages/Booking";
import Dashboard from "./pages/Dashboard";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import AdminCars from "./pages/AdminCars";
import AdminBookings from "./pages/AdminBookings";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";
export default function App(){return <Routes>
 <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/>
 <Route element={<ProtectedRoute/>}><Route element={<Layout/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/cars" element={<Cars/>}/><Route path="/cars/:id" element={<CarDetails/>}/><Route path="/book/:id" element={<Booking/>}/><Route path="/my-bookings" element={<MyBookings/>}/><Route path="/profile" element={<Profile/>}/></Route></Route>
 <Route element={<ProtectedRoute admin/>}><Route element={<Layout admin/>}><Route path="/admin/dashboard" element={<Dashboard admin/>}/><Route path="/admin/cars" element={<AdminCars/>}/><Route path="/admin/bookings" element={<AdminBookings/>}/><Route path="/admin/reports" element={<Reports/>}/></Route></Route>
 <Route path="*" element={<NotFound/>}/>
 </Routes>}
