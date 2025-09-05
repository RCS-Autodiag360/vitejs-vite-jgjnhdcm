import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const steps = [
  { key: "clients", label: "Client", path: "/clients" },
  { key: "vehicules", label: "Véhicule", path: "/vehicules" },
  { key: "diagnostic", label: "Diagnostic", path: "/diagnostic" },
  { key: "rapport", label: "PDF", path: "/rapport" },
] as const;

export default function StepProgress() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/parametres')) return null;
  const navigate = useNavigate();

  const currentIndex = steps.findIndex(s => pathname.startsWith(s.path));
  const active = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div style={{display:"flex", gap:8, alignItems:"center", margin:"0.5rem 0 1rem", flexWrap:"wrap"}}>
      {steps.map((s, i) => {
        const done = i < active;
        const isActive = i === active;
        const base = {
          display:"flex",
          alignItems:"center",
          gap:8,
          cursor:"pointer",
          padding: "8px 12px",
          borderRadius: 9999,
          border: "1px solid " + (isActive ? "#2563eb" : done ? "#10b981" : "#d1d5db"),
          background: isActive ? "rgba(37, 99, 235, .08)" : done ? "rgba(16,185,129,.08)" : "#fff",
          color: isActive ? "#1f2937" : done ? "#065f46" : "#374151",
          boxShadow: isActive ? "0 6px 16px rgba(37,99,235,.15)" : "none",
          transition: "transform .15s ease",
        } as React.CSSProperties;
        return (
          <div key={s.key} onClick={() => navigate(s.path)} style={base}>
            <div style={{
              width: 28, height: 28, borderRadius: 9999, 
              display:"grid", placeItems:"center",
              fontWeight: 800,
              background: done ? "#10b981" : isActive ? "#2563eb" : "#e5e7eb",
              color: done || isActive ? "#fff" : "#111827"
            }}>{i+1}</div>
            <span style={{fontWeight:700}}>{s.label}</span>
          </div>
        );
      })}
      <div style={{marginLeft:"auto", fontSize:".85rem", color:"#6b7280"}}>
        {Math.max(0, active) + 1} / {steps.length}
      </div>
    </div>
  );
}
