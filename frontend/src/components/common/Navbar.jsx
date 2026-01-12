
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { key: "home", label: "Home", path: "/", icon: "🏠" },
  { key: "cabinet", label: "Cabinet", path: "/cabinet", icon: "👥" },
  { key: "faculty", label: "Faculty", path: "/faculty", icon: "👨‍🏫" },
  { key: "events", label: "Events", path: "/events", icon: "📅" },
  { key: "announcements", label: "Announcements", path: "/announcements", icon: "📢" },
  { key: "programs", label: "Programs", path: "/programs", icon: "🎯" },
  { key: "gallery", label: "Gallery", path: "/gallery", icon: "📸" },
  { key: "tickets", label: "Tickets", path: "/tickets", icon: "🎟️" },
  { key: "admin", label: "Admin", path: "/admin/login", icon: "🔐" },
];

const sidebarVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1 }
};

export default function Navbar() {
  return (
    <motion.aside
      className="sidebar"
      initial="hidden"
      animate="visible"
      variants={sidebarVariants}
    >
      {/* Header Block - Logo left, text right */}
      <motion.div
        className="sidebarHeader"
        variants={itemVariants}
      >
        {/* TCS Logo Circle - Left side */}
        <motion.div
          className="logoCircle"
          whileHover={{ scale: 1.05, rotate: 3 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* TCS text */}
          <span className="logoText">TCS</span>
          {/* Shine effect */}
          <div className="logoShine" />
        </motion.div>

        {/* Text - Right side - hidden on small sidebar */}
        <div className="sidebarBranding hide-sm">
          {/* Title - THE COMPUTING SOCIETY */}
          <div className="brandingTitle">
            <div className="brandWord brandThe">THE</div>
            <div className="brandWord brandComputing">COMPUTING</div>
            <div className="brandWord brandSociety">SOCIETY</div>
          </div>

          {/* Department subtitle */}
          <div className="brandingSubtitle">
            DEPT. OF COMPUTER SCIENCE
          </div>
        </div>

        {/* Subtle glow behind */}
        <div className="headerGlow" />
      </motion.div>

      {/* Navigation Links */}
      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <motion.div
            key={item.key}
            variants={itemVariants}
            whileHover={{ x: 4 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <NavLink
              to={item.path}
              className={({ isActive }) => `navLink ${isActive ? "navLinkActive" : ""}`}
              end={item.path === "/"}
            >
              <span style={{ fontSize: "1.1rem" }}>{item.icon}</span>
              <span className="hide-sm">{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Footer */}
      <motion.div
        variants={itemVariants}
        style={{
          marginTop: "auto",
          padding: "1rem 0.5rem",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{
          color: "var(--text-dim)",
          fontSize: "0.72rem",
          textAlign: "center",
          opacity: 0.75,
        }}>
          <div style={{ marginBottom: "0.25rem" }}>© TCS • UAF</div>
          <div style={{
            background: "linear-gradient(90deg, #dc2743, #c234a5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 600,
          }}>
            2024–25 Cabinet
          </div>
        </div>
      </motion.div>
    </motion.aside>
  );
}
