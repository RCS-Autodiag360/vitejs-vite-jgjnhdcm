import jsPDF from "jspdf";
import { exportProPDF } from "../utils/pdfExporter";
import { Store } from "../lib/store";

interface Props {
  client: any;
  vehicule: any;
  diagnostic: any;
}

function getDraft(key: string) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
}

function formatKV(doc: jsPDF, x: number, y: number, rows: Array<[string, string]>) {
  const lineH = 7;
  rows.forEach(([k, v], i) => {
    doc.text(k, x, y + i*lineH);
    doc.text(':', x+58, y + i*lineH);
    doc.text(v || '-', x+62, y + i*lineH);
  });
  return y + rows.length * lineH;
}

export default function ReportPreview({ client, vehicule, diagnostic }: Props) {
  function handleExportPDF() {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    // =========== Header ===========
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageW, 26, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255,255,255);
    doc.setFontSize(16);
    doc.text("AutoDiag360 — Rapport de Diagnostic", 10, 17);

    // Logo (optionnel: on dessine un rond)
    doc.setFillColor(255,255,255);
    doc.circle(pageW-14, 13, 6, "F");

    // =========== Cadres client/véhicule ===========
    doc.setTextColor(17,24,39);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Client", 10, 38);
    doc.line(10, 40, 56, 40);
    doc.setFont("helvetica", "normal");
    let y = formatKV(doc, 12, 47, [
      ["Nom", (client?.nom || "") + " " + (client?.prenom || "")],
      ["Société", client?.societe || ""],
      ["Adresse", client?.adresse || ""],
      ["Code postal", client?.codePostal || ""],
      ["Téléphone", client?.telephone || ""],
      ["Email", client?.email || ""],
    ]);

    doc.setFont("helvetica", "bold");
    doc.text("Véhicule", 110, 38);
    doc.line(110, 40, 165, 40);
    doc.setFont("helvetica", "normal");
    formatKV(doc, 112, 47, [
      ["Immatriculation", vehicule?.immatriculation || ""],
      ["Marque", vehicule?.marque || ""],
      ["Modèle", vehicule?.modele || ""],
      ["Année", vehicule?.annee || ""],
      ["Motorisation", vehicule?.motorisation || ""],
      ["VIN", vehicule?.vin || ""],
      ["Kilométrage", vehicule?.kilometrage || ""],
    ]);

    // Score global / 40
    const globalScoreRaw = Number(localStorage.getItem("draft_score40") || 0);
    const globalScore = isFinite(globalScoreRaw) ? globalScoreRaw : 0;

    doc.setFont("helvetica","bold");
    doc.setFontSize(12);
    doc.text("Résumé Diagnostic", 10, 120);
    doc.line(10, 122, 60, 122);
    doc.setFont("helvetica","normal");
    doc.text(`Score global: ${globalScore}/40`, 12, 130);
    
    // Direction & Freins
    doc.setFont("helvetica","bold");
    doc.text("Direction & Freins", 12, 138);
    doc.setFont("helvetica","normal");
    let y2 = 146;
    [
      ["Direction assistée", diagnostic?.habitacle?.dirAssistee?.type || ""],
      ["Côte disque (AV)", diagnostic?.securite?.avant?.disqueCote || ""],
      ["Diamètre disque (AV)", diagnostic?.securite?.avant?.disqueDiametre || ""],
      ["Côte disque (AR)", diagnostic?.securite?.arriere?.disqueCote || ""],
      ["Diamètre disque (AR)", diagnostic?.securite?.arriere?.disqueDiametre || ""],
    ].forEach(([k, v]) => {
      doc.text(`${k}: ${v || '-'}`, 14, y2);
      y2 += 6;
    });

    // Feux
    doc.setFont("helvetica","bold");
    doc.text("Feux", 12, y2 + 6);

    // Défaillances par section (filtrées)
    doc.setFont("helvetica","bold");
    doc.text("Défaillances par section", 12, y2 + 24);
    doc.setFont("helvetica","normal");
    try {
      let d = diagnostic; try { if (!d) d = JSON.parse(localStorage.getItem("draft_diagnostic") || "{}"); } catch {}
      const add = (title:string, arr:string[], y:number) => { if (!arr || !arr.length) return y; doc.text(title, 12, y); y+=6; arr.forEach(it=>{ doc.text(`• ${it}`, 16, y); y+=6; }); return y+2; };
      const issuesExt:string[] = []; const issuesHab:string[] = []; const issuesSec:string[] = [];
      // Collecte légère (mêmes heuristiques que PDFEditor)
      try {
        (d.exterieur?.carrosserie?.defauts||[]).forEach((x:any)=>{ if (x?.etat || x?.position) issuesExt.push(`Carrosserie — ${[x.etat,x.position].filter(Boolean).join(" / ")}`); });
        (d.exterieur?.vitrage?.defauts||[]).forEach((x:any)=>{ if (x?.etat || x?.position) issuesExt.push(`Vitrage — ${[x.etat,x.position].filter(Boolean).join(" / ")}`); });
      } catch {}
      const feux = d?.exterieur?.feux||{}; const sides = d?.exterieur?.feuxSides||{};
      ["Feu de jour","Position AV","Croisement","Phare","Antibrouillard","Clignotant","Répétiteur","Position AR","Plaque","Recul","Antibrouillard","Clignotant","Stop"].forEach((k)=>{ if (feux[k]) issuesExt.push(`Feux — ${k}${sides[k]?` — ${sides[k]}`:""}`); });
      try {
        if (d.habitacle?.lectureDefauts) issuesHab.push("Lecture des défauts — Anomalies lues");
      } catch {}
      let yD = y2 + 32;
      yD = add("Défauts Extérieur", issuesExt, yD);
      yD = add("Défauts Habitacle/Moteur", issuesHab, yD);
      yD = add("Défauts Organes de sécurité", issuesSec, yD);
    } catch {}

    doc.setFont("helvetica","normal");
    let yF = y2 + 14;
    const feux = diagnostic?.exterieur?.feux || {};
    const listAV = ["Feu de jour","Position AV","Croisement","Phare","Antibrouillard","Clignotant","Répétiteur"];
    const listAR = ["Position AR","Plaque","Recul","Antibrouillard","Clignotant"];
    listAV.forEach((k)=>{ doc.text(`${k}: ${feux[k] ? "Oui" : "Non"}`, 14, yF); yF += 6; });
    let yF2 = y2 + 14;
    listAR.forEach((k)=>{ doc.text(`${k}: ${feux[k] ? "Oui" : "Non"}`, 110, yF2); yF2 += 6; });
    y2 = Math.max(yF, yF2) + 6;
    

    // Tableau simplifié d'anomalies (si présentes)
    const anomalies = (diagnostic && diagnostic.__issuesAll) ? diagnostic.__issuesAll as string[] : [];
    const lines = Array.isArray(anomalies) ? anomalies : [];
    let yStart = 210;
    if (lines.length) {
      doc.setFont("helvetica","bold");
      doc.text("Anomalies relevées :", 12, yStart);
      doc.setFont("helvetica","normal");
      yStart += 6;
      lines.forEach((l, idx) => {
        const wrapped = doc.splitTextToSize(`• ${l}`, pageW - 24);
        if (yStart + (wrapped.length * 6) > pageH - 20) {
          // Footer + new page
          doc.setFontSize(9);
          doc.setTextColor(107,114,128);
          doc.text(`Page ${doc.getNumberOfPages()}`, pageW - 26, pageH - 8);
          doc.addPage();
          yStart = 20;
        }
        doc.text(wrapped, 12, yStart);
        yStart += wrapped.length * 6;
      });
    } else {
      doc.text("Aucune anomalie majeure saisie.", 12, yStart);
    }

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(107,114,128);
    doc.text("Généré par AutoDiag360", 10, pageH - 8);
    doc.text(`Page ${doc.getNumberOfPages()}`, pageW - 26, pageH - 8);

    saveToHistory();
    doc.save(`rapport-${vehicule?.immatriculation || "vehicule"}.pdf`);
  }

  // Aperçu simple
  return (
    <div className="space-y-4">
      <div className="p-4 border rounded shadow-sm bg-white">
        <h3 className="font-semibold mb-2">Synthèse</h3>
        <p><strong>Client:</strong> {( (client && (client.nom||client.prenom)) ? `${client.nom||""} ${client.prenom||""}` : `${(getDraft("draft_client")?.nom||"-")} ${(getDraft("draft_client")?.prenom||"")}` )}</p>
        <p><strong>Véhicule:</strong> {(vehicule?.marque||"-")+" "+(vehicule?.modele||"")} — {vehicule?.immatriculation||"-"}</p>
        <p><strong>Score:</strong> {localStorage.getItem("draft_score40") || "0"}/40</p>
      </div>

      <button onClick={handleExportPDF} className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700">
        📄 Exporter le PDF
      </button>

      <button onClick={() => exportProPDF(getDraft("draft_client") || client, getDraft("draft_vehicule") || vehicule, JSON.parse(localStorage.getItem("draft_diagnostic") || "{}"))} className="px-4 py-2 bg-black text-white rounded shadow hover:opacity-90">
        ✨ Exporter le PDF (Pro)
      </button>
    </div>
  );
}
