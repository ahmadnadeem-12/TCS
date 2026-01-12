
import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Cabinet from "../pages/Cabinet";
import Faculty from "../pages/Faculty";
import Events from "../pages/Events";
import EventDetails from "../pages/EventDetails";
import Announcements from "../pages/Announcements";
import Programs from "../pages/Programs";
import Gallery from "../pages/Gallery";
import Tickets from "../pages/Tickets";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AdminLogin from "../pages/AdminLogin";
import Dashboard from "../pages/Dashboard";
import AdminTickets from "../pages/admin/AdminTickets";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cabinet" element={<Cabinet />} />
      <Route path="/faculty" element={<Faculty />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/:id" element={<EventDetails />} />
      <Route path="/announcements" element={<Announcements />} />
      <Route path="/programs" element={<Programs />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/tickets" element={<Tickets />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<Dashboard />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
