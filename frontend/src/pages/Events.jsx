
import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { EventContext } from "../context/EventContext";
import { formatDate } from "../utils/helpers";
import { Button } from "../components/ui/Button";
import "../assets/styles/pages/events.css";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  },
  exit: { opacity: 0, y: -20, scale: 0.95 }
};

export default function Events() {
  const eventsCtx = useContext(EventContext);
  const [filter, setFilter] = useState("upcoming");

  const events = useMemo(() => eventsCtx.list(), [eventsCtx, eventsCtx.version]);

  const filtered = useMemo(() => {
    if (filter === "featured") return events.filter(e => e.featured);
    if (filter === "past") return events.filter(e => e.status === "past");
    return events.filter(e => e.status !== "past");
  }, [events, filter]);

  const filters = [
    { key: "upcoming", label: "Upcoming", icon: "📅" },
    { key: "featured", label: "Featured", icon: "⭐" },
    { key: "past", label: "Past", icon: "📜" },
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
            <div className="sectionTitle">Events & Activities</div>
            <div className="sectionSubtitle">
              Discover workshops, hackathons, and networking events
            </div>
          </div>
          <div className="pill pillRed">Smart Event Module</div>
        </div>
      </motion.div>

      {/* Filter Pills */}
      <motion.div
        className="filterPills"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {filters.map((f) => (
          <motion.button
            key={f.key}
            className={`filterPill ${filter === f.key ? "active" : ""}`}
            onClick={() => setFilter(f.key)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <span style={{ marginRight: "0.35rem" }}>{f.icon}</span>
            {f.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Events Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          className="eventsGrid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0 }}
        >
          {filtered.map((e, index) => (
            <motion.div
              key={e.id}
              className="eventCard"
              variants={cardVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {/* Status Badge */}
              <div className={`eventStatus ${e.status}`}>
                {e.status === "open" ? "Open" : e.status === "closed" ? "Closed" : "Past"}
              </div>

              <div className="eventInner">
                <div style={{ fontWeight: 900, fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                  {e.title}
                </div>

                <div className="eventMeta">
                  <span>📅 {formatDate(e.date)}</span>
                  <span className="separator" />
                  <span>🕐 {e.time}</span>
                  <span className="separator" />
                  <span>📍 {e.venue}</span>
                </div>

                {/* Description Preview */}
                {e.description && (
                  <div style={{
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                    marginTop: "0.75rem",
                    lineHeight: 1.6,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}>
                    {e.description}
                  </div>
                )}

                {/* Tags */}
                <div className="eventTags">
                  {(e.tags || []).slice(0, 3).map((t) => (
                    <span key={t} className="eventTag">{t}</span>
                  ))}
                  {e.featured && <span className="eventTag featured">⭐ Featured</span>}
                </div>

                {/* Capacity Bar */}
                {e.capacity && e.seatsRemaining !== undefined && (
                  <div className="capacityBar">
                    <div className="capacityLabel">
                      <span>Capacity</span>
                      <span>{e.capacity - e.seatsRemaining}/{e.capacity} registered</span>
                    </div>
                    <div className="capacityTrack">
                      <motion.div
                        className="capacityFill"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${((e.capacity - e.seatsRemaining) / e.capacity) * 100}%`
                        }}
                        transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                      />
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="eventActions">
                  <Link to={`/events/${e.id}`}>
                    <motion.button
                      className="btn btnGhost"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      View Details
                    </motion.button>
                  </Link>
                  {e.status === "open" && (
                    <Link to="/tickets">
                      <Button>Get Ticket</Button>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Empty State */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="emptyState"
          style={{ textAlign: "center", padding: "3rem 1rem" }}
        >
          <div style={{ fontSize: "4rem", marginBottom: "1rem", opacity: 0.4 }}>
            {filter === "featured" ? "⭐" : filter === "past" ? "📜" : "📅"}
          </div>
          <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)" }}>
            No {filter} events
          </div>
          <div style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>
            Check back later for updates
          </div>
        </motion.div>
      )}
    </section>
  );
}
