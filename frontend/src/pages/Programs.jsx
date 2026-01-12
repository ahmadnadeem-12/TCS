
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { listPrograms } from "../services/programService";
import "../assets/styles/pages/programs.css";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } }
};

export default function Programs() {
  const [items, setItems] = useState(() => listPrograms());
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const refresh = () => setItems(listPrograms());
    window.addEventListener("tcs:ls", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("tcs:ls", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const filtered = filter === "all" ? items : items.filter(p => p.type === filter);

  const types = [
    { key: "all", label: "All Programs", icon: "📚" },
    { key: "workshop", label: "Workshops", icon: "🛠️" },
    { key: "bootcamp", label: "Bootcamps", icon: "🚀" },
    { key: "competition", label: "Competitions", icon: "🏆" },
    { key: "talk", label: "Talks", icon: "🎤" },
  ];

  return (
    <section className="section">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="sectionHeader">
          <div>
            <div className="sectionTitle">Programs</div>
            <div className="sectionSubtitle">
              Explore our workshops, bootcamps, and competitions
            </div>
          </div>
          <div className="pill pillRed">🎯 Learning</div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginBottom: "1.5rem" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {types.map(t => (
          <motion.button
            key={t.key}
            className={`pill ${filter === t.key ? "pillRed" : ""}`}
            style={{ cursor: "pointer" }}
            onClick={() => setFilter(t.key)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {t.icon} {t.label}
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        className="programsGrid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {filtered.map((p) => (
          <motion.div
            key={p.id}
            className="programCard"
            variants={cardVariants}
            whileHover={{ scale: 1.02, y: -8 }}
          >
            {/* Type Badge */}
            <div className={`programType ${p.type}`}>{p.type}</div>

            <div className="programInner">
              <div className="programIcon">{p.icon}</div>
              <div className="programTitle">{p.title}</div>
              <div className="programDesc">{p.description}</div>

              {/* Tags */}
              {(p.tags || []).length > 0 && (
                <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  {p.tags.slice(0, 3).map(t => (
                    <span key={t} className="pill" style={{ fontSize: ".65rem" }}>{t}</span>
                  ))}
                </div>
              )}

              {/* Stats */}
              <div className="programStats">
                <div className="programStat">
                  <div className="programStatValue">{p.duration}</div>
                  <div className="programStatLabel">Duration</div>
                </div>
                <div className="programStat">
                  <div className="programStatValue">{p.participants}</div>
                  <div className="programStatLabel">Participants</div>
                </div>
              </div>

              {/* Info */}
              <div style={{ marginTop: "1rem", fontSize: ".82rem", color: "var(--text-muted)" }}>
                <div>📅 {p.startDate || "TBA"}</div>
                <div>👨‍🏫 {p.instructor || "TBA"}</div>
              </div>

              {/* Status & Action */}
              <div className="programActions">
                <span className={`pill ${p.status === "open" || p.status === "ongoing" ? "pillRed" : ""}`}>
                  {p.status}
                </span>
                <button className="btn btnPrimary" style={{ padding: ".45rem .9rem", fontSize: ".78rem" }}>
                  Register
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <motion.div
          style={{ textAlign: "center", padding: "3rem 1rem" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div style={{ fontSize: "4rem", marginBottom: "1rem", opacity: 0.4 }}>🎯</div>
          <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)" }}>No Programs Found</div>
          <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Try a different category</div>
        </motion.div>
      )}
    </section>
  );
}
