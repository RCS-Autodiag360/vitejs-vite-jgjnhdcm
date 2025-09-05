import jsPDF from "jspdf";



type AutoTableFn = (doc: any, options: any) => void;
let autoTableCached: AutoTableFn | null = null;
async function getAutoTable(): Promise<AutoTableFn | null> {
  if (autoTableCached) return autoTableCached;
  try {
    // @vite-ignore to prevent prebundle scan; still requires package installed at runtime
    const mod: any = await import(/* @vite-ignore */ "jspdf-autotable");
    autoTableCached = mod?.default || mod;
    return autoTableCached;
  } catch (e) {
    console.warn("[pdf] jspdf-autotable non disponible:", e);
    return null;
  }
}

// Normalise et supprime les diacritiques problématiques pour certains viewers PDF
function safeText(input: any): string {
  if (input === undefined || input === null) return "-";
  const s = String(input);
  try {
    // Préserver les caractères usuels mais éviter les combinaisons NFD exotiques
    return s.normalize("NFC").replace(/[\u0000-\u001F]/g, "");
  } catch {
    return s;
  }
}
export async function exportConclusionPDF(client: any, vehicule: any, diagnostic: any) {
  const doc = new jsPDF();

  patchDoc(doc);
  doc.setFont("times","normal");
const at = await getAutoTable();
const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text(safeText("GarageDiag - Rapport de Conclusion"), pageWidth / 2, 20, { align: "center" });

  doc.setTextColor(0, 0, 0);

  doc.setFontSize(14);
  doc.text(safeText("🧑 Fiche Client"), 14, 45);
  at && at(doc, {
    startY: 50,
    head: [["Nom", "Prénom", "Téléphone", "Email"]],
    body: [[client?.nom || "-", client?.prenom || "-", client?.telephone || "-", client?.email || "-"]],
  });

  doc.setFontSize(14);
  doc.text(safeText("🚗 Identification Véhicule"), 14, doc.lastAutoTable.finalY + 15);
  at && at(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [["Marque", "Modèle", "Immatriculation", "Année"]],
    body: [[vehicule?.marque || "-", vehicule?.modele || "-", vehicule?.immatriculation || "-", vehicule?.annee || "-"]],
  });

  doc.setFontSize(14);
  doc.text(safeText("🛠️ Diagnostic"), 14, doc.lastAutoTable.finalY + 15);
  const diagRows = Object.entries(diagnostic || {}).map(([key, value]) => [
    key,
    typeof value === "object" ? JSON.stringify(value) : String(value),
  ]);
  at && at(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [["Élément", "État"]],
    body: diagRows,
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(safeText("GarageDiag - Rapport généré automatiquement"), pageWidth / 2, pageHeight - 10, { align: "center" });

  if (!at && (doc as any).autoTable && typeof (doc as any).autoTable === "function") {
  try { (doc as any).autoTable({ head: [["Observations"]], body: [["Plugin detecté via doc.autoTable"]] }); } catch {}
}
if (!at && (doc as any).autoTable && typeof (doc as any).autoTable === "function") {
  try { (doc as any).autoTable({ head: [["Observations"]], body: [["Plugin detecté via doc.autoTable"]] }); } catch {}
}
doc.save(`rapport_${vehicule?.immatriculation || "vehicule"}.pdf`);
}


import { Store } from "../lib/store";

export async function exportProPDF(client: any, vehicule: any, diagnostic: any) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  patchDoc(doc);
  doc.setFont("times","normal");
const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Brand header
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageW, 88, "F");
  doc.setTextColor(255,255,255);
  doc.setFont("times", "bold");
  doc.setFontSize(18);

  const settings = Store.settings ? Store.settings() : { garageName: "GarageDiag" };
  const headerLeft = `${settings.garageName || "GarageDiag"}`;
  doc.text(safeText(headerLeft), 36, 36);
  doc.setFontSize(12);
  if (settings?.siret) doc.text(safeText(`SIRET: ${settings.siret}`), 36, 58);
  if (settings?.headerNote) doc.text(String(settings.headerNote).slice(0,90), 36, 74);

  doc.setFontSize(16);
  doc.text(safeText(safeText("Rapport d'inspection")), pageW - 36, 36, { align: "right" });
  doc.setFontSize(11);
  doc.text(safeText(new Date().toLocaleString("fr-FR")), pageW - 36, 58, { align: "right" });

  // Card: Client & Véhicule (two columns)
  const y0 = 116;
  doc.setTextColor(0,0,0);
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  writeHeading(doc, "Client", 36, y0);
  writeHeading(doc, "Vehicule", pageW/2 + 18, y0);

  doc.setFont("times", "normal");
  doc.setFontSize(11);
  const c = client || {};
  const v = vehicule || {};
  const left = 36, right = pageW/2 + 18;
  const lH = 18;
  const fmt = (x:number,y:number,k:string,val:string|undefined)=>{ doc.text(safeText(`${k}`), x, y); doc.text(safeText(":"), x+110, y); doc.text(safeText(val || "-"), x+120, y); };
  let y = y0 + 22;
  fmt(left, y, "Nom", (c.nom ? `${c.nom} ${c.prenom||""}` : "-")); y+=lH;
  fmt(left, y, "Société", c.societe); y+=lH;
  fmt(left, y, "Adresse", c.adresse); y+=lH;
  fmt(left, y, "Code postal", c.codePostal); y+=lH;
  fmt(left, y, "Téléphone", c.telephone); y+=lH;
  fmt(left, y, "Email", c.email); 

  y = y0 + 22;
  fmt(right, y, "Immatriculation", v.immatriculation); y+=lH;
  fmt(right, y, "Marque", v.marque); y+=lH;
  fmt(right, y, "Modèle", v.modele); y+=lH;
  fmt(right, y, "VIN", v.vin); y+=lH;
  fmt(right, y, "Km", v.kilometrage ? String(v.kilometrage) : undefined); y+=lH;
  fmt(right, y, "MEC", v.miseEnCirculation);

  // Separator
  doc.setDrawColor(226,232,240);
  doc.line(36, y0 + 160, pageW - 36, y0 + 160);

  // Score + summary
  const score = Number(localStorage.getItem("draft_score40") || 0);
  doc.setFont("helvetica","bold");
  doc.setFontSize(13);
  doc.text(safeText("Synthèse & priorités"), 36, y0 + 190);
  doc.setFont("helvetica","normal");
  doc.setFontSize(11);

  const issues:string[] = [];
  try {
    const d = diagnostic || JSON.parse(localStorage.getItem("draft_diagnostic") || "{}");
    // Example: extract generic issues (safe if fields missing)
    const frein = d.securite?.freinage || {};
    if (frein?.avDisquesEtat && frein.avDisquesEtat !== "bon") issues.push(`Freins AV — disques ${frein.avDisquesEtat}`);
    if (frein?.arDisquesEtat && frein.arDisquesEtat !== "bon") issues.push(`Freins AR — disques ${frein.arDisquesEtat}`);
  } catch {}

  const body = issues.length ? issues.map(x=>[x]) : [["Aucune anomalie majeure saisie"]];
  at && at(doc, {
    startY: y0 + 206,
    head: [["Observations prioritaires"]],
    body,
    styles: { fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [15,23,42] },
    margin: { left: 36, right: 36 },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i=1;i<=pageCount;i++){
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor(107,114,128);
    doc.text(safeText("Généré par GarageDiag"), 36, pageH - 24);
    doc.text(safeText(`Page ${i}/${pageCount}`), pageW - 36, pageH - 24, { align: "right" });
  }

  doc.save(`rapport_pro_${(vehicule?.immatriculation || "vehicule")}.pdf`);
}

function writeHeading(doc: any, text: string, x: number, y: number) {
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.text(safeText(safeText(text)), x, y);
  doc.setFont("times", "normal");
  doc.setFontSize(11);
}


// Sanitize all doc.text calls at runtime (covers every exporter without touching call sites)
function patchDoc(doc: any) {
  const _text = doc.text.bind(doc);
  doc.text = (txt: any, ...rest: any[]) => {
    try {
      const cleanse = (v: any) => {
        let s = String(v ?? "-");
        try {
          s = s.normalize("NFD");
          // Strip combining marks, control chars, zero-width & bidi, NBSP, bullets
          s = s.replace(/[\u0000-\u001F\u007F]/g, "")
               .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
               .replace(/[\u00A0\u202F]/g, " ")
               .replace(/[•·◦●■□▪▫◆◇►▶]/g, "-");
          s = s.normalize("NFC");
        } catch {}
        return s;
      };
      if (Array.isArray(txt)) return _text(txt.map(cleanse), ...(rest as any));
      return _text(cleanse(txt), ...(rest as any));
    } catch {
      return _text(txt as any, ...(rest as any));
    }
  };
}

