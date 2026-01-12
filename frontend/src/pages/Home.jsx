
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { getHomeContent } from "../services/homeService";
import "../assets/styles/pages/home.css";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function Home() {
  const [content, setContent] = useState(() => getHomeContent());

  useEffect(() => {
    const refresh = () => setContent(getHomeContent());
    window.addEventListener("tcs:ls", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("tcs:ls", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const { heroTitle, heroBadge, heroDescription, stats, notices, features, quickLinks } = content;

  return (
    <section className="section" style={{ position: "relative", overflow: "hidden" }}>
      {/* Floating Orbs */}
      <div className="floatingOrb orb1" />
      <div className="floatingOrb orb2" />
      <div className="floatingOrb orb3" />
      <div className="gridPattern" />

      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        {/* Welcome Banner */}
        <motion.div className="welcomeBanner" variants={itemVariants}>
          <div style={{ position: "relative", zIndex: 1 }}>
            <div className="pill pillRed" style={{ display: "inline-block", marginBottom: "1rem" }}>
              {heroBadge}
            </div>

            <motion.div
              className="welcomeTitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              style={{ fontSize: "3rem", lineHeight: 1.1 }}
            >
              <span className="wordThe">{heroTitle?.line1}</span>{" "}
              <span className="wordComputing">{heroTitle?.line2}</span>{" "}
              <span className="wordSociety">{heroTitle?.line3}</span>
            </motion.div>

            <div className="welcomeSubtitle" style={{ maxWidth: 650, marginTop: "1rem" }}>
              {heroDescription}
            </div>

            <div className="heroButtons">
              <Link to="/events"><Button>Explore Events</Button></Link>
              <Link to="/tickets"><Button variant="ghost">Get Tickets</Button></Link>
              <Link to="/programs"><Button variant="ghost">View Programs</Button></Link>
            </div>

            {/* Stats */}
            <div className="heroStats">
              {(stats || []).map((s, i) => (
                <motion.div
                  key={i}
                  className="statItem"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                >
                  <div className="statNumber">{s.number}</div>
                  <div className="statLabel">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="hr" />

        {/* Notice Cards - Clickable */}
        <motion.div className="noticeGrid" variants={itemVariants}>
          {(notices || []).map((n, index) => {
            // Determine navigation path based on notice type
            const getPath = () => {
              const title = n.title?.toLowerCase() || "";
              if (title.includes("announcement")) return "/announcements";
              if (title.includes("event")) return "/events";
              if (title.includes("ticket")) return "/tickets";
              return n.link || "/";
            };

            return (
              <Link key={n.id || index} to={getPath()} style={{ textDecoration: "none" }}>
                <motion.div
                  className="noticeCard"
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  style={{ cursor: "pointer" }}
                >
                  <div className="noticeInner">
                    <div className="noticeIcon" style={{ background: n.gradient }}>
                      {n.icon}
                    </div>
                    <div className="noticeTitle">{n.title}</div>
                    <div className="noticeMeta">{n.meta}</div>
                    <div className="noticeActions">
                      <span className="btn btnPrimary" style={{ padding: ".5rem 1rem", fontSize: ".78rem" }}>Open</span>
                      <span className="btn btnGhost" style={{ padding: ".5rem 1rem", fontSize: ".78rem" }}>Details</span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </motion.div>

        <div className="hr" />

        {/* Features */}
        <motion.div variants={itemVariants}>
          <div className="sectionHeader" style={{ marginBottom: "1rem" }}>
            <div>
              <div className="sectionTitle" style={{ fontSize: "1.3rem" }}>What We Offer</div>
              <div className="sectionSubtitle">Programs designed to elevate your skills</div>
            </div>
          </div>

          <div className="featureGrid">
            {(features || []).map((f, idx) => (
              <motion.div
                key={f.id || idx}
                className="featureCard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + idx * 0.1 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <div className="featureIcon">{f.icon}</div>
                <div className="featureTitle">{f.title}</div>
                <div className="featureDesc">{f.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="hr" />

        {/* Quick Links */}
        <motion.div variants={itemVariants} style={{ textAlign: "center" }}>
          <div className="sectionSubtitle" style={{ marginBottom: "1rem" }}>Quick Access</div>
          <div className="quickLinks" style={{ justifyContent: "center" }}>
            {(quickLinks || []).map((q, i) => (
              <Link key={q.id || i} to={q.path} className="quickLink">
                <span>{q.icon}</span> {q.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
