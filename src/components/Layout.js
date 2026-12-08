import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CarFront, LayoutDashboard, CalendarDays, UserRound, FileBarChart, LogOut, Menu, X, PlusCircle, Home, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
const adminLinks=[["/admin/dashboard","Dashboard",LayoutDashboard],["/admin/cars","Manage cars",CarFront],["/admin/bookings","Bookings",CalendarDays],["/admin/reports","Reports",FileBarChart]];
const userLinks=[["/dashboard","Dashboard",LayoutDashboard],["/cars","Explore cars",CarFront],["/my-bookings","My bookings",CalendarDays],["/profile","My profile",UserRound]];
export default function Layout({admin=false}) {
 const [open,setOpen]=useState(false);const {user,logout}=useAuth();const nav=useNavigate();const links=admin?adminLinks:userLinks;
 const exit=()=>{logout();nav("/")};
 return <div className="app-shell">
  <aside className={`sidebar ${open?"sidebar-open":""}`}>
   <div className="brand"><span className="brand-mark"><CarFront size={22}/></span><span>VELORA<small>DRIVE YOUR WAY</small></span><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div>
   <div className="side-label">{admin?"ADMIN WORKSPACE":"YOUR WORKSPACE"}</div>
   <nav className="side-nav">{links.map(([to,label,Icon])=><NavLink key={to} to={to} onClick={()=>setOpen(false)} className={({isActive})=>`nav-link ${isActive?"active":""}`}><Icon size={18}/><span>{label}</span><ChevronRight className="nav-chevron" size={15}/></NavLink>)}</nav>
   <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{user?.name?.[0]?.toUpperCase()||"U"}</div><div className="profile-mini-info"><b>{user?.name||"Guest"}</b><span>{admin?"Administrator":"Customer"}</span></div></div><button className="nav-link logout-link" onClick={exit}><LogOut size={18}/>Sign out</button></div>
  </aside>
  {open&&<div className="mobile-backdrop" onClick={()=>setOpen(false)}/>}
  <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/><span>{admin?"Admin":"Customer"}</span></div><div className="topbar-right"><span className="status-dot"/> System online <div className="top-avatar">{user?.name?.[0]?.toUpperCase()||"U"}</div></div></header><div className="page-content"><Outlet/></div></main>
 </div>
}
