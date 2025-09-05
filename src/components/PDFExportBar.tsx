import * as React from "react";
import { useLocation } from "react-router-dom";
import { exportConclusionPDF, exportProPDF } from "../utils/pdfExporter";

function getDraft<T=any>(key: string): T | null {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
}

export default function PDFExportBar() {
  const { pathname } = useLocation();
  const show = /apercu|preview|conclusion/i.test(pathname || "");
  if (!show) return null;

  const onClassic = () => {
    const client = getDraft("draft_client");
    const vehicule = getDraft("draft_vehicule");
    const diagnostic = getDraft("draft_diagnostic");
    exportConclusionPDF(client, vehicule, diagnostic);
  };

  const onPro = () => {
    const client = getDraft("draft_client");
    const vehicule = getDraft("draft_vehicule");
    const diagnostic = getDraft("draft_diagnostic");
    exportProPDF(client, vehicule, diagnostic);
  };

  return (
    <div style={{
      position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 50,
      background: "rgba(15,23,42,0.95)", color: "white",
      display: "flex", gap: "12px", alignItems: "center", justifyContent: "center",
      padding: "10px 12px", boxShadow: "0 -2px 10px rgba(0,0,0,.15)"
    }}>
      <button onClick={onClassic} style={{ padding: "10px 14px", borderRadius: 10, border: 0, cursor: "pointer" }}>
        📄 PDF classique
      </button>
      <button onClick={onPro} style={{ padding: "10px 14px", borderRadius: 10, border: 0, cursor: "pointer", background: "white", color: "black" }}>
        ✨ PDF Pro
      </button>
    </div>
  );
}
