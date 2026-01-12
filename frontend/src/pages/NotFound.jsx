
import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const nav = useNavigate();
  return (
    <section className="section">
      <div className="sectionTitle">404</div>
      <div className="sectionSubtitle" style={{ marginTop: ".35rem" }}>Page not found.</div>
      <div style={{ marginTop: ".9rem" }}>
        <button className="btn btnGhost" onClick={() => nav("/")}>Go Home</button>
      </div>
    </section>
  );
}
