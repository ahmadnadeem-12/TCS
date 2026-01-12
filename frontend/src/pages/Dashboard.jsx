
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { EventContext } from "../context/EventContext";
import { ThemeContext } from "../context/ThemeContext";
import { listTickets, setCheckedIn } from "../services/ticketService";
import { listCabinet, createCabinetMember, updateCabinetMember, deleteCabinetMember } from "../services/cabinetService";
import { listFaculty, createFaculty, updateFaculty, deleteFaculty } from "../services/facultyService";
import { getHomeContent, saveHomeContent, resetHomeContent } from "../services/homeService";
import { listAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from "../services/announcementService";
import { listPrograms, createProgram, updateProgram, deleteProgram } from "../services/programService";
import { listGalleryAlbums, createAlbum, updateAlbum, deleteAlbum, addImageToAlbum, removeImageFromAlbum, resetGallery } from "../services/galleryService";
import { applyTheme, formatDate } from "../utils/helpers";
import { Modal } from "../components/ui/Modal";
import { ImageUploader } from "../components/ui/ImageUploader";

// Image helpers
function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.crossOrigin = "anonymous";
    img.src = src;
  });
}

async function centerCropSquare(dataUrl, outSize = 512) {
  const img = await loadImage(dataUrl);
  const side = Math.min(img.width, img.height);
  const sx = Math.floor((img.width - side) / 2);
  const sy = Math.floor((img.height - side) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);
  return canvas.toDataURL("image/jpeg", 0.9);
}

// Admin tabs order (matching sidebar)
const ADMIN_TABS = [
  { key: "home", label: "🏠 Home", icon: "🏠" },
  { key: "cabinet", label: "👥 Cabinet", icon: "👥" },
  { key: "faculty", label: "👨‍🏫 Faculty", icon: "👨‍🏫" },
  { key: "events", label: "📅 Events", icon: "📅" },
  { key: "announcements", label: "📢 Announcements", icon: "📢" },
  { key: "programs", label: "🎯 Programs", icon: "🎯" },
  { key: "gallery", label: "📸 Gallery", icon: "📸" },
  { key: "tickets", label: "🎟️ Tickets", icon: "🎟️" },
  { key: "theme", label: "🎨 Theme", icon: "🎨" },
];

export default function Dashboard() {
  const nav = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const eventsCtx = useContext(EventContext);
  const themeCtx = useContext(ThemeContext);

  const [tab, setTab] = useState("home");
  const [draftTheme, setDraftTheme] = useState(themeCtx.theme);
  const [hasUnsaved, setHasUnsaved] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [editing, setEditing] = useState(null);

  // Data refresh trigger
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey(k => k + 1);

  // Listen to localStorage changes
  useEffect(() => {
    const handler = () => refresh();
    window.addEventListener("tcs:ls", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("tcs:ls", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  // Theme live preview
  useEffect(() => { applyTheme(draftTheme); }, [draftTheme]);
  useEffect(() => { if (!hasUnsaved) setDraftTheme(themeCtx.theme); }, [themeCtx.theme]);

  // Data
  const events = useMemo(() => eventsCtx.list(), [eventsCtx, eventsCtx.version, refreshKey]);
  const tickets = useMemo(() => listTickets(), [refreshKey]);
  const cabinet = useMemo(() => listCabinet(), [refreshKey]);
  const faculty = useMemo(() => listFaculty(), [refreshKey]);
  const homeContent = useMemo(() => getHomeContent(), [refreshKey]);
  const announcements = useMemo(() => listAnnouncements(), [refreshKey]);
  const programs = useMemo(() => listPrograms(), [refreshKey]);
  const gallery = useMemo(() => listGalleryAlbums(), [refreshKey]);

  // Auth check
  if (!user) {
    return (
      <section className="section">
        <div className="sectionTitle">Admin Dashboard</div>
        <div className="sectionSubtitle" style={{ marginTop: ".35rem" }}>Please login first.</div>
        <button className="btn btnPrimary" style={{ marginTop: ".9rem" }} onClick={() => nav("/admin/login")}>Admin Login</button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="section">
        <div className="sectionTitle">Access Denied</div>
        <div className="sectionSubtitle" style={{ marginTop: ".35rem" }}>This area is for admin only.</div>
        <button className="btn btnGhost" style={{ marginTop: ".9rem" }} onClick={() => nav("/")}>Go Home</button>
      </section>
    );
  }

  // ==================== HANDLERS ====================

  // Events
  const openEventCreate = () => {
    setEditing({ title: "", date: "2025-12-31", time: "18:00", venue: "", status: "open", featured: false, capacity: 100, seatsRemaining: 100, tags: [], description: "" });
    setModalType("event");
    setModalOpen(true);
  };

  const openEventEdit = (e) => {
    setEditing({ ...e });
    setModalType("event");
    setModalOpen(true);
  };

  const saveEvent = () => {
    if (!editing?.title) return;
    if (editing.id) eventsCtx.update(editing.id, editing);
    else eventsCtx.create(editing);
    setModalOpen(false);
  };

  // Cabinet/Faculty
  const openPersonCreate = (type) => {
    if (type === "cabinet") {
      setEditing({ name: "", role: "", degree: "", agNo: "", interests: [], phone: "", email: "", summary: "", avatar: "", socials: { linkedin: "", instagram: "", facebook: "" } });
    } else {
      setEditing({ name: "", departmentRole: "Professor", education: "", experienceYears: 0, expertise: [], courses: [], universities: [], email: "", phone: "", summary: "", avatar: "", socials: { linkedin: "", website: "" } });
    }
    setModalType(type);
    setModalOpen(true);
  };

  const openPersonEdit = (item, type) => {
    setEditing({ ...item });
    setModalType(type);
    setModalOpen(true);
  };

  const savePerson = () => {
    if (!editing?.name) return;
    if (modalType === "cabinet") {
      if (editing.id) updateCabinetMember(editing.id, editing);
      else createCabinetMember(editing);
    } else {
      if (editing.id) updateFaculty(editing.id, editing);
      else createFaculty(editing);
    }
    setModalOpen(false);
    refresh();
  };

  const deletePerson = (id, type) => {
    if (!confirm("Delete this profile?")) return;
    if (type === "cabinet") deleteCabinetMember(id);
    else deleteFaculty(id);
    refresh();
  };

  // Announcements
  const openAnnouncementCreate = () => {
    setEditing({ title: "", body: "", date: new Date().toISOString().split("T")[0], priority: "normal", tags: [], link: "", linkText: "" });
    setModalType("announcement");
    setModalOpen(true);
  };

  const openAnnouncementEdit = (item) => {
    setEditing({ ...item });
    setModalType("announcement");
    setModalOpen(true);
  };

  const saveAnnouncement = () => {
    if (!editing?.title) return;
    if (editing.id) updateAnnouncement(editing.id, editing);
    else createAnnouncement(editing);
    setModalOpen(false);
    refresh();
  };

  // Programs
  const openProgramCreate = () => {
    setEditing({ title: "", type: "workshop", description: "", icon: "📚", duration: "", participants: 0, status: "upcoming", startDate: "", instructor: "", tags: [] });
    setModalType("program");
    setModalOpen(true);
  };

  const openProgramEdit = (item) => {
    setEditing({ ...item });
    setModalType("program");
    setModalOpen(true);
  };

  const saveProgram = () => {
    if (!editing?.title) return;
    if (editing.id) updateProgram(editing.id, editing);
    else createProgram(editing);
    setModalOpen(false);
    refresh();
  };

  // Gallery
  const openAlbumCreate = () => {
    setEditing({ title: "", images: [] });
    setModalType("album");
    setModalOpen(true);
  };

  const openAlbumEdit = (item) => {
    setEditing({ ...item });
    setModalType("album");
    setModalOpen(true);
  };

  const saveAlbum = () => {
    if (!editing?.title) return;
    if (editing.id) updateAlbum(editing.id, editing);
    else createAlbum(editing);
    setModalOpen(false);
    refresh();
  };

  // Gallery image upload modal state
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalAlbumId, setImageModalAlbumId] = useState(null);
  const [pendingImage, setPendingImage] = useState("");

  const handleAddImage = (albumId) => {
    setImageModalAlbumId(albumId);
    setPendingImage("");
    setImageModalOpen(true);
  };

  const confirmAddImage = () => {
    if (pendingImage && imageModalAlbumId) {
      addImageToAlbum(imageModalAlbumId, pendingImage);
      refresh();
    }
    setImageModalOpen(false);
    setPendingImage("");
  };

  // Home Content
  const [homeEditing, setHomeEditing] = useState(null);

  const openHomeEdit = () => {
    setHomeEditing({ ...homeContent });
    setModalType("home");
    setModalOpen(true);
  };

  const saveHomeChanges = () => {
    if (homeEditing) {
      saveHomeContent(homeEditing);
      refresh();
    }
    setModalOpen(false);
  };

  return (
    <section className="section">
      {/* Header */}
      <div className="sectionHeader">
        <div>
          <div className="sectionTitle">Admin Dashboard</div>
          <div className="sectionSubtitle">Manage all content (localStorage based)</div>
        </div>
        <motion.button className="btn btnGhost" onClick={() => { logout(); nav("/"); }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          Logout
        </motion.button>
      </div>

      {/* Tabs - Order matches sidebar */}
      <div style={{ display: "flex", gap: ".4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {ADMIN_TABS.map(t => (
          <motion.button
            key={t.key}
            className={`pill ${tab === t.key ? "pillRed" : ""}`}
            style={{ cursor: "pointer" }}
            onClick={() => setTab(t.key)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {t.label}
          </motion.button>
        ))}
      </div>

      <div className="hr" />

      {/* ==================== HOME TAB ==================== */}
      {tab === "home" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Edit home page content (hero, stats, notices, features)</div>
            <button className="btn btnPrimary" onClick={openHomeEdit}>✏️ Edit Home Content</button>
          </div>
          <div className="hr" />

          <div className="cardGrid">
            <div className="card">
              <div style={{ fontWeight: 900 }}>Hero Title</div>
              <div className="sectionSubtitle" style={{ marginTop: ".3rem" }}>
                {homeContent.heroTitle?.line1} {homeContent.heroTitle?.line2} {homeContent.heroTitle?.line3}
              </div>
            </div>
            <div className="card">
              <div style={{ fontWeight: 900 }}>Stats ({homeContent.stats?.length || 0})</div>
              <div className="sectionSubtitle" style={{ marginTop: ".3rem" }}>
                {homeContent.stats?.map(s => s.number).join(" • ")}
              </div>
            </div>
            <div className="card">
              <div style={{ fontWeight: 900 }}>Notices ({homeContent.notices?.length || 0})</div>
              <div className="sectionSubtitle" style={{ marginTop: ".3rem" }}>
                {homeContent.notices?.map(n => n.title).join(", ")}
              </div>
            </div>
            <div className="card">
              <div style={{ fontWeight: 900 }}>Features ({homeContent.features?.length || 0})</div>
              <div className="sectionSubtitle" style={{ marginTop: ".3rem" }}>
                {homeContent.features?.map(f => f.title).join(", ")}
              </div>
            </div>
          </div>

          <button className="btn btnGhost" style={{ marginTop: "1rem" }} onClick={() => { resetHomeContent(); refresh(); }}>
            Reset to Defaults
          </button>
        </div>
      )}

      {/* ==================== CABINET TAB ==================== */}
      {tab === "cabinet" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage cabinet members</div>
            <button className="btn btnPrimary" onClick={() => openPersonCreate("cabinet")}>+ Add Member</button>
          </div>
          <div className="hr" />
          <div className="cardGrid">
            {cabinet.map(m => (
              <div key={m.id} className="card">
                <div style={{ display: "flex", gap: ".75rem", alignItems: "center" }}>
                  <div className="dpWrap" style={{ width: 50, height: 50 }}>
                    <div className="dpInner"><img src={m.avatar} alt={m.name} /></div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 900 }}>{m.name}</div>
                    <div className="sectionSubtitle">{m.role}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".75rem" }}>
                  <button className="btn btnGhost" onClick={() => openPersonEdit(m, "cabinet")}>Edit</button>
                  <button className="btn btnGhost" onClick={() => deletePerson(m.id, "cabinet")}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== FACULTY TAB ==================== */}
      {tab === "faculty" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage faculty members</div>
            <button className="btn btnPrimary" onClick={() => openPersonCreate("faculty")}>+ Add Faculty</button>
          </div>
          <div className="hr" />
          <div className="cardGrid">
            {faculty.map(f => (
              <div key={f.id} className="card">
                <div style={{ display: "flex", gap: ".75rem", alignItems: "center" }}>
                  <div className="dpWrap" style={{ width: 50, height: 50 }}>
                    <div className="dpInner"><img src={f.avatar} alt={f.name} /></div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 900 }}>{f.name}</div>
                    <div className="sectionSubtitle">{f.departmentRole}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".75rem" }}>
                  <button className="btn btnGhost" onClick={() => openPersonEdit(f, "faculty")}>Edit</button>
                  <button className="btn btnGhost" onClick={() => deletePerson(f.id, "faculty")}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== EVENTS TAB ==================== */}
      {tab === "events" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage events</div>
            <button className="btn btnPrimary" onClick={openEventCreate}>+ Add Event</button>
          </div>
          <div className="hr" />
          <div className="cardGrid">
            {events.map(e => (
              <div key={e.id} className="card">
                <div style={{ fontWeight: 900 }}>{e.title}</div>
                <div className="sectionSubtitle" style={{ marginTop: ".25rem" }}>{formatDate(e.date)} • {e.venue}</div>
                <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap", marginTop: ".5rem" }}>
                  {e.featured && <span className="pill pillRed">Featured</span>}
                  <span className="pill">{e.status}</span>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".75rem" }}>
                  <button className="btn btnGhost" onClick={() => openEventEdit(e)}>Edit</button>
                  <button className="btn btnGhost" onClick={() => eventsCtx.remove(e.id)}>Delete</button>
                  <button className="btn btnPrimary" style={{ fontSize: ".75rem", padding: ".4rem .7rem" }} onClick={() => eventsCtx.update(e.id, { featured: !e.featured })}>
                    {e.featured ? "Unfeature" : "Feature"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== ANNOUNCEMENTS TAB ==================== */}
      {tab === "announcements" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage announcements (full CRUD access)</div>
            <button className="btn btnPrimary" onClick={openAnnouncementCreate}>+ Add Announcement</button>
          </div>
          <div className="hr" />
          <div style={{ display: "grid", gap: "1rem" }}>
            {announcements.map(a => (
              <div key={a.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                      <div style={{ fontWeight: 900 }}>{a.title}</div>
                      <span className={`pill ${a.priority === "urgent" ? "pillRed" : a.priority === "important" ? "" : ""}`} style={{ fontSize: ".65rem" }}>
                        {a.priority}
                      </span>
                    </div>
                    <div className="sectionSubtitle" style={{ marginTop: ".3rem" }}>{a.body?.slice(0, 100)}...</div>
                    <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap", marginTop: ".5rem" }}>
                      {(a.tags || []).map(t => <span key={t} className="pill" style={{ fontSize: ".65rem" }}>{t}</span>)}
                    </div>
                  </div>
                  <div style={{ fontSize: ".75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{a.date}</div>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".75rem" }}>
                  <button className="btn btnGhost" onClick={() => openAnnouncementEdit(a)}>Edit</button>
                  <button className="btn btnGhost" onClick={() => { deleteAnnouncement(a.id); refresh(); }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== PROGRAMS TAB ==================== */}
      {tab === "programs" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage programs (full CRUD access)</div>
            <button className="btn btnPrimary" onClick={openProgramCreate}>+ Add Program</button>
          </div>
          <div className="hr" />
          <div className="cardGrid">
            {programs.map(p => (
              <div key={p.id} className="card">
                <div style={{ display: "flex", gap: ".75rem", alignItems: "center" }}>
                  <div style={{ fontSize: "2rem" }}>{p.icon}</div>
                  <div>
                    <div style={{ fontWeight: 900 }}>{p.title}</div>
                    <div className="sectionSubtitle">{p.type} • {p.duration}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap", marginTop: ".5rem" }}>
                  <span className="pill">{p.status}</span>
                  {(p.tags || []).slice(0, 2).map(t => <span key={t} className="pill" style={{ fontSize: ".65rem" }}>{t}</span>)}
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".75rem" }}>
                  <button className="btn btnGhost" onClick={() => openProgramEdit(p)}>Edit</button>
                  <button className="btn btnGhost" onClick={() => { deleteProgram(p.id); refresh(); }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== GALLERY TAB ==================== */}
      {tab === "gallery" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".6rem" }}>
            <div className="sectionSubtitle">Manage gallery albums and images</div>
            <div style={{ display: "flex", gap: ".5rem" }}>
              <button className="btn btnPrimary" onClick={openAlbumCreate}>+ Add Album</button>
              <button className="btn btnGhost" onClick={() => { resetGallery(); refresh(); }}>Reset Gallery</button>
            </div>
          </div>
          <div className="hr" />
          <div style={{ display: "grid", gap: "1.5rem" }}>
            {gallery.map(album => (
              <div key={album.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".75rem" }}>
                  <div style={{ fontWeight: 900, fontSize: "1.1rem" }}>{album.title}</div>
                  <div style={{ display: "flex", gap: ".5rem" }}>
                    <button className="btn btnGhost" style={{ padding: ".35rem .7rem", fontSize: ".75rem" }} onClick={() => openAlbumEdit(album)}>
                      ✏️ Edit
                    </button>
                    <button className="btn btnGhost" style={{ padding: ".35rem .7rem", fontSize: ".75rem" }} onClick={() => handleAddImage(album.id)}>
                      ➕ Add Image
                    </button>
                    <button className="btn btnGhost" style={{ padding: ".35rem .7rem", fontSize: ".75rem" }} onClick={() => { deleteAlbum(album.id); refresh(); }}>
                      🗑️ Delete Album
                    </button>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: ".5rem" }}>
                  {album.images.map((img, idx) => (
                    <div key={idx} style={{ position: "relative", aspectRatio: "1", borderRadius: "8px", overflow: "hidden", background: "rgba(0,0,0,0.3)" }}>
                      <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        onClick={() => { removeImageFromAlbum(album.id, img); refresh(); }}
                        style={{
                          position: "absolute", top: 4, right: 4,
                          width: 20, height: 20, borderRadius: "50%",
                          background: "rgba(220,39,67,0.9)", border: "none",
                          color: "#fff", fontSize: "12px", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <div className="sectionSubtitle" style={{ marginTop: ".5rem" }}>{album.images.length} images</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TICKETS TAB ==================== */}
      {tab === "tickets" && (
        <div>
          <div className="sectionSubtitle">View registrations and check-in attendees</div>
          <div className="hr" />
          <div style={{ display: "grid", gap: ".75rem" }}>
            {tickets.map(t => {
              const ev = events.find(e => e.id === t.eventId);
              return (
                <div key={t.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 900 }}>{ev?.title || "Event"}</div>
                    <div className="sectionSubtitle">{t.name} • {t.rollNo} • {t.email}</div>
                  </div>
                  <button
                    className={`btn ${t.checkedIn ? "btnGhost" : "btnPrimary"}`}
                    onClick={() => { setCheckedIn(t.id, !t.checkedIn); refresh(); }}
                  >
                    {t.checkedIn ? "✓ Checked In" : "Check In"}
                  </button>
                </div>
              );
            })}
            {tickets.length === 0 && <div className="sectionSubtitle">No tickets yet.</div>}
          </div>
        </div>
      )}

      {/* ==================== THEME TAB ==================== */}
      {tab === "theme" && (
        <div>
          <div className="sectionSubtitle">Customize all website colors • Changes apply live • Enter 'TCS ADMIN' to save</div>
          <div className="hr" />

          {/* Group colors by category */}
          {(() => {
            const groups = {
              "🎨 Background Colors": ["Background Dark", "Background Darker", "Background Purple", "Background Card"],
              "✨ Accent Colors": ["Accent Red", "Accent Pink", "Accent Purple", "Accent Cyan", "Accent Gold"],
              "📝 Text Colors": ["Text Primary", "Text Secondary", "Text Muted", "Text Dim"],
              "🔲 Border Colors": ["Border Soft", "Border Glow"],
              "🌈 Gradient Colors": ["Gradient Start", "Gradient Middle", "Gradient End"],
              "🏷️ Title Colors": ["Title THE", "Title COMPUTING", "Title SOCIETY"],
              "🎯 UI Elements": ["Sidebar Active", "Button Primary Start", "Button Primary End", "Card Glow"],
              "🪟 Glass Effect": ["Glass Background", "Glass Border"]
            };

            return Object.entries(groups).map(([groupName, keys]) => (
              <div key={groupName} className="card" style={{ marginBottom: "1rem" }}>
                <div style={{ fontWeight: 800, marginBottom: ".75rem", fontSize: ".95rem" }}>{groupName}</div>
                <div style={{ display: "grid", gap: ".5rem" }}>
                  {keys.map(k => draftTheme[k] !== undefined && (
                    <div key={k} style={{ display: "flex", gap: ".75rem", alignItems: "center" }}>
                      <div style={{ width: 150, color: "var(--text-muted)", fontSize: ".82rem" }}>{k}</div>
                      <input
                        type="color"
                        value={draftTheme[k]?.startsWith("#") ? draftTheme[k] : "#ffffff"}
                        onChange={e => { setDraftTheme(t => ({ ...t, [k]: e.target.value })); setHasUnsaved(true); }}
                        style={{ width: 36, height: 28, borderRadius: 6, border: "1px solid var(--border-soft)", background: "transparent", cursor: "pointer" }}
                      />
                      <input
                        className="input"
                        value={draftTheme[k]}
                        onChange={e => { setDraftTheme(t => ({ ...t, [k]: e.target.value })); setHasUnsaved(true); }}
                        style={{ flex: 1, maxWidth: 160 }}
                      />
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: draftTheme[k], border: "1px solid rgba(255,255,255,0.2)" }} />
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()}

          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: "1rem" }}>
            <button className="btn btnGhost" onClick={() => { themeCtx.reset(); setHasUnsaved(false); }}>Reset to Defaults</button>
            <button className={`btn ${hasUnsaved ? "btnPrimary" : "btnGhost"}`} disabled={!hasUnsaved}
              onClick={() => {
                const code = prompt("Enter 'TCS ADMIN' to save theme:");
                if (code?.toUpperCase() === "TCS ADMIN") { themeCtx.setTheme(draftTheme); setHasUnsaved(false); alert("Theme saved!"); }
                else alert("Invalid code.");
              }}>Save Theme</button>
            <button className="btn btnGhost" disabled={!hasUnsaved} onClick={() => { setDraftTheme(themeCtx.theme); setHasUnsaved(false); }}>Cancel</button>
          </div>
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      <Modal open={modalOpen} title={modalType === "event" ? (editing?.id ? "Edit Event" : "Add Event") : modalType === "cabinet" ? (editing?.id ? "Edit Member" : "Add Member") : modalType === "faculty" ? (editing?.id ? "Edit Faculty" : "Add Faculty") : modalType === "announcement" ? (editing?.id ? "Edit Announcement" : "Add Announcement") : modalType === "program" ? (editing?.id ? "Edit Program" : "Add Program") : modalType === "album" ? (editing?.id ? "Edit Album" : "Add Album") : modalType === "home" ? "Edit Home Content" : "Edit"} onClose={() => setModalOpen(false)} maxWidth="720px">

        {/* Event Modal */}
        {modalType === "event" && editing && (
          <div style={{ display: "grid", gap: ".7rem" }}>
            <div><div className="label">Title</div><input className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
            <div className="formRow">
              <div><div className="label">Date</div><input type="date" className="input" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} /></div>
              <div><div className="label">Time</div><input type="time" className="input" value={editing.time} onChange={e => setEditing({ ...editing, time: e.target.value })} /></div>
            </div>
            <div><div className="label">Venue</div><input className="input" value={editing.venue} onChange={e => setEditing({ ...editing, venue: e.target.value })} /></div>
            <div className="formRow">
              <div><div className="label">Status</div>
                <select className="input" value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  <option value="open">Open</option><option value="closed">Closed</option><option value="past">Past</option>
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                <input type="checkbox" checked={editing.featured} onChange={e => setEditing({ ...editing, featured: e.target.checked })} />
                <span className="sectionSubtitle">Featured</span>
              </div>
            </div>
            <div><div className="label">Description</div><textarea className="input" style={{ minHeight: 80, borderRadius: 12 }} value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={saveEvent}>Save</button>
            </div>
          </div>
        )}

        {/* Cabinet/Faculty Modal */}
        {(modalType === "cabinet" || modalType === "faculty") && editing && (
          <div style={{ display: "grid", gap: ".7rem" }}>
            {/* Avatar Upload */}
            <div style={{ display: "flex", gap: "1.25rem", alignItems: "flex-start" }}>
              <div style={{ width: 130, flexShrink: 0 }}>
                <div className="label" style={{ marginBottom: ".5rem" }}>Profile Photo</div>
                <ImageUploader
                  value={editing.avatar}
                  onChange={(url) => setEditing({ ...editing, avatar: url })}
                  placeholder="Upload Photo"
                  aspectRatio="1"
                  maxSize={256}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div><div className="label">Name</div><input className="input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
              </div>
            </div>
            {modalType === "cabinet" && (
              <>
                <div className="formRow">
                  <div><div className="label">Role</div><input className="input" value={editing.role} onChange={e => setEditing({ ...editing, role: e.target.value })} /></div>
                  <div><div className="label">Degree</div><input className="input" value={editing.degree} onChange={e => setEditing({ ...editing, degree: e.target.value })} /></div>
                </div>
                <div className="formRow">
                  <div><div className="label">AG No</div><input className="input" value={editing.agNo} onChange={e => setEditing({ ...editing, agNo: e.target.value })} /></div>
                  <div><div className="label">Phone</div><input className="input" value={editing.phone} onChange={e => setEditing({ ...editing, phone: e.target.value })} /></div>
                </div>
                <div><div className="label">Email</div><input className="input" value={editing.email} onChange={e => setEditing({ ...editing, email: e.target.value })} /></div>
              </>
            )}
            {modalType === "faculty" && (
              <>
                <div className="formRow">
                  <div><div className="label">Role</div>
                    <select className="input" value={editing.departmentRole} onChange={e => setEditing({ ...editing, departmentRole: e.target.value })}>
                      <option>Chairman</option><option>Professor</option><option>Supervisor</option><option>Lecturer</option>
                    </select>
                  </div>
                  <div><div className="label">Experience Years</div><input type="number" className="input" value={editing.experienceYears} onChange={e => setEditing({ ...editing, experienceYears: +e.target.value })} /></div>
                </div>
                <div><div className="label">Education</div><input className="input" value={editing.education} onChange={e => setEditing({ ...editing, education: e.target.value })} /></div>
                <div><div className="label">Expertise (comma sep)</div><input className="input" value={(editing.expertise || []).join(", ")} onChange={e => setEditing({ ...editing, expertise: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} /></div>
              </>
            )}
            <div><div className="label">Summary</div><textarea className="input" style={{ minHeight: 70, borderRadius: 12 }} value={editing.summary} onChange={e => setEditing({ ...editing, summary: e.target.value })} /></div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={savePerson}>Save</button>
            </div>
          </div>
        )}

        {/* Announcement Modal */}
        {modalType === "announcement" && editing && (
          <div style={{ display: "grid", gap: ".7rem" }}>
            <div><div className="label">Title</div><input className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
            <div><div className="label">Body</div><textarea className="input" style={{ minHeight: 100, borderRadius: 12 }} value={editing.body} onChange={e => setEditing({ ...editing, body: e.target.value })} /></div>
            <div className="formRow">
              <div><div className="label">Date</div><input type="date" className="input" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} /></div>
              <div><div className="label">Priority</div>
                <select className="input" value={editing.priority} onChange={e => setEditing({ ...editing, priority: e.target.value })}>
                  <option value="normal">Normal</option><option value="important">Important</option><option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div><div className="label">Tags (comma sep)</div><input className="input" value={(editing.tags || []).join(", ")} onChange={e => setEditing({ ...editing, tags: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} /></div>
            <div className="formRow">
              <div><div className="label">Link URL</div><input className="input" value={editing.link} onChange={e => setEditing({ ...editing, link: e.target.value })} /></div>
              <div><div className="label">Link Text</div><input className="input" value={editing.linkText} onChange={e => setEditing({ ...editing, linkText: e.target.value })} /></div>
            </div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={saveAnnouncement}>Save</button>
            </div>
          </div>
        )}

        {/* Program Modal */}
        {modalType === "program" && editing && (
          <div style={{ display: "grid", gap: ".7rem" }}>
            <div className="formRow">
              <div><div className="label">Title</div><input className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
              <div><div className="label">Icon (emoji)</div><input className="input" value={editing.icon} onChange={e => setEditing({ ...editing, icon: e.target.value })} /></div>
            </div>
            <div><div className="label">Description</div><textarea className="input" style={{ minHeight: 80, borderRadius: 12 }} value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
            <div className="formRow">
              <div><div className="label">Type</div>
                <select className="input" value={editing.type} onChange={e => setEditing({ ...editing, type: e.target.value })}>
                  <option value="workshop">Workshop</option><option value="bootcamp">Bootcamp</option><option value="competition">Competition</option><option value="talk">Talk</option>
                </select>
              </div>
              <div><div className="label">Status</div>
                <select className="input" value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  <option value="upcoming">Upcoming</option><option value="open">Open</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="formRow">
              <div><div className="label">Duration</div><input className="input" value={editing.duration} onChange={e => setEditing({ ...editing, duration: e.target.value })} /></div>
              <div><div className="label">Participants</div><input type="number" className="input" value={editing.participants} onChange={e => setEditing({ ...editing, participants: +e.target.value })} /></div>
            </div>
            <div className="formRow">
              <div><div className="label">Start Date</div><input type="date" className="input" value={editing.startDate} onChange={e => setEditing({ ...editing, startDate: e.target.value })} /></div>
              <div><div className="label">Instructor</div><input className="input" value={editing.instructor} onChange={e => setEditing({ ...editing, instructor: e.target.value })} /></div>
            </div>
            <div><div className="label">Tags (comma sep)</div><input className="input" value={(editing.tags || []).join(", ")} onChange={e => setEditing({ ...editing, tags: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} /></div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={saveProgram}>Save</button>
            </div>
          </div>
        )}

        {/* Album Modal */}
        {modalType === "album" && editing && (
          <div style={{ display: "grid", gap: ".7rem" }}>
            <div><div className="label">Album Title</div><input className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
            <div className="sectionSubtitle">Images can be added after creating the album</div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={saveAlbum}>Save</button>
            </div>
          </div>
        )}

        {/* Home Content Modal */}
        {modalType === "home" && homeEditing && (
          <div style={{ display: "grid", gap: ".7rem", maxHeight: "60vh", overflowY: "auto" }}>
            <div><div className="label">Badge Text</div><input className="input" value={homeEditing.heroBadge} onChange={e => setHomeEditing({ ...homeEditing, heroBadge: e.target.value })} /></div>
            <div className="formRow">
              <div><div className="label">Title Line 1</div><input className="input" value={homeEditing.heroTitle?.line1} onChange={e => setHomeEditing({ ...homeEditing, heroTitle: { ...homeEditing.heroTitle, line1: e.target.value } })} /></div>
              <div><div className="label">Title Line 2</div><input className="input" value={homeEditing.heroTitle?.line2} onChange={e => setHomeEditing({ ...homeEditing, heroTitle: { ...homeEditing.heroTitle, line2: e.target.value } })} /></div>
            </div>
            <div><div className="label">Title Line 3</div><input className="input" value={homeEditing.heroTitle?.line3} onChange={e => setHomeEditing({ ...homeEditing, heroTitle: { ...homeEditing.heroTitle, line3: e.target.value } })} /></div>
            <div><div className="label">Description</div><textarea className="input" style={{ minHeight: 60, borderRadius: 12 }} value={homeEditing.heroDescription} onChange={e => setHomeEditing({ ...homeEditing, heroDescription: e.target.value })} /></div>

            <div className="hr" />
            <div style={{ fontWeight: 900 }}>Stats</div>
            {(homeEditing.stats || []).map((s, i) => (
              <div key={i} className="formRow">
                <div><div className="label">Number</div><input className="input" value={s.number} onChange={e => { const arr = [...homeEditing.stats]; arr[i].number = e.target.value; setHomeEditing({ ...homeEditing, stats: arr }); }} /></div>
                <div><div className="label">Label</div><input className="input" value={s.label} onChange={e => { const arr = [...homeEditing.stats]; arr[i].label = e.target.value; setHomeEditing({ ...homeEditing, stats: arr }); }} /></div>
              </div>
            ))}

            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end", marginTop: ".5rem" }}>
              <button className="btn btnGhost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btnPrimary" onClick={saveHomeChanges}>Save</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Gallery Image Upload Modal */}
      <Modal
        open={imageModalOpen}
        title="Add Image to Album"
        onClose={() => setImageModalOpen(false)}
        maxWidth="400px"
      >
        <div style={{ display: "grid", gap: "1rem" }}>
          <ImageUploader
            value={pendingImage}
            onChange={setPendingImage}
            placeholder="Drop image here or click to browse"
            aspectRatio="16/9"
            maxSize={1024}
          />
          <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
            <button className="btn btnGhost" onClick={() => setImageModalOpen(false)}>Cancel</button>
            <button
              className="btn btnPrimary"
              disabled={!pendingImage}
              onClick={confirmAddImage}
            >
              Add Image
            </button>
          </div>
        </div>
      </Modal>
    </section >
  );
}
