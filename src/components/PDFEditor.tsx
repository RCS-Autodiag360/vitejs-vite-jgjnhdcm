import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import { Card, CardHeader, CardContent, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Store } from "../lib/store";

interface PDFEditorProps {
  client: any;
  vehicule: any;
  diagnostic: any;
}

export default function PDFEditor({ client, vehicule, diagnostic }: PDFEditorProps) {
  const navigate = useNavigate();
  const settings = Store.settings();
  
  // Récupération correcte des données depuis localStorage
  const [actualClient] = useState(() => {
    try {
      const saved = localStorage.getItem("draft_client");
      return saved ? JSON.parse(saved) : client || {};
    } catch {
      return client || {};
    }
  });

  const [actualVehicule] = useState(() => {
    try {
      const saved = localStorage.getItem("draft_vehicule");
      return saved ? JSON.parse(saved) : vehicule || {};
    } catch {
      return vehicule || {};
    }
  });

  const [actualDiagnostic] = useState(() => {
    try {
      const saved = localStorage.getItem("draft_diagnostic");
      return saved ? JSON.parse(saved) : diagnostic || {};
    } catch {
      return diagnostic || {};
    }
  });
  
  const [pdfConfig, setPdfConfig] = useState(() => {
    try {
      const saved = localStorage.getItem("draft_pdf_config");
      return saved ? JSON.parse(saved) : {
        garageName: settings.garageName || "Mon Garage",
        garageAddress: settings.address || "123 Rue de l'Automobile, 75000 Paris",
        garagePhone: settings.phone || "01 23 45 67 89",
        garageEmail: settings.email || "contact@mongarage.fr",
        siret: settings.siret || "12345678901234",
        inspectorName: settings.diagnostician || "Jean Dupont",
        inspectorTitle: "Technicien Expert",
        reportTitle: "Rapport de Diagnostic Automobile",
        includePhotos: true,
        includeRecommendations: true,
        customNotes: "",
        reportDate: new Date().toISOString().split('T')[0]
      };
    } catch {
      return {
        garageName: settings.garageName || "Mon Garage",
        garageAddress: settings.address || "123 Rue de l'Automobile, 75000 Paris",
        garagePhone: settings.phone || "01 23 45 67 89",
        garageEmail: settings.email || "contact@mongarage.fr",
        siret: settings.siret || "12345678901234",
        inspectorName: settings.diagnostician || "Jean Dupont",
        inspectorTitle: "Technicien Expert",
        reportTitle: "Rapport de Diagnostic Automobile",
        includePhotos: true,
        includeRecommendations: true,
        customNotes: "",
        reportDate: new Date().toISOString().split('T')[0]
      };
    }
  });

  // Auto-save configuration
  useEffect(() => {
    try {
      localStorage.setItem("draft_pdf_config", JSON.stringify(pdfConfig));
    } catch {}
  }, [pdfConfig]);

  const updateConfig = (field: string, value: any) => {
    setPdfConfig(prev => ({ ...prev, [field]: value }));
  };

  // Calcul du score global
  const globalScore = (() => {
    try {
      return Number(localStorage.getItem("draft_score40") || 0);
    } catch {
      return 0;
    }
  })();

  // Collecte des défauts pour le PDF
  const collectAllIssues = () => {
    const issues: string[] = [];
    const d = actualDiagnostic;

    // ===== Extérieur =====
    try {
      (d.exterieur?.carrosserie?.defauts || []).forEach((x:any) => {
        if (x?.etat || x?.position) issues.push(`Carrosserie — ${[x.etat, x.position].filter(Boolean).join(" / ")}`);
      });
      (d.exterieur?.vitrage?.defauts || []).forEach((x:any) => {
        if (x?.etat || x?.position) issues.push(`Vitrage — ${[x.etat, x.position].filter(Boolean).join(" / ")}`);
      });
      
      // Feux (défectueux uniquement, avec côté)
      const feux = d.exterieur?.feux || {};
      const sides = d.exterieur?.feuxSides || {};
      const listAV = ["Feu de jour","Position AV","Croisement","Phare","Antibrouillard","Clignotant","Répétiteur"];
      const listAR = ["Position AR","Plaque","Recul","Antibrouillard","Clignotant","Stop"];
      [...listAV, ...listAR].forEach((k:string) => {
        if (feux[k] === false) issues.push(`Feux — ${k}${sides[k] ? ' — ' + sides[k] : ''} défectueux`);
      });
      
      // Pneus
      const pneusAV = d.exterieur?.pneusAvant;
      const pneusAR = d.exterieur?.pneusArriere;
      if (pneusAV?.usure !== undefined && pneusAV.usure <= 50) issues.push(`Pneus avant — ${pneusAV.usure <= 0 ? 'Urgent' : pneusAV.usure <= 25 ? 'Au témoin' : 'À prévoir'}`);
      if (pneusAR?.usure !== undefined && pneusAR.usure <= 50) issues.push(`Pneus arrière — ${pneusAR.usure <= 0 ? 'Urgent' : pneusAR.usure <= 25 ? 'Au témoin' : 'À prévoir'}`);
      
      if (d.exterieur?.plaqueAvant?.etat) issues.push(`Plaque avant — ${d.exterieur.plaqueAvant.etat}`);
      if (d.exterieur?.plaqueArriere?.etat) issues.push(`Plaque arrière — ${d.exterieur.plaqueArriere.etat}`);
    } catch {}

    // ===== Habitacle / Moteur =====
    try {
      (d.habitacle?.voyants || []).forEach((v:any, i:number) => {
        if (v?.type) issues.push(`Voyant ${i+1} — ${v.type}${v.type === 'autre' && v.autre ? ` (${v.autre})` : ''}`);
      });
      if (d.habitacle?.lectureDefauts) issues.push("Lecture des défauts — Anomalies lues");
      
      // Liquide de frein
      const lf = d.habitacle?.liquideFrein || {};
      if (typeof lf.humidite === "number" && lf.humidite >= 2) issues.push(`Liquide de frein — Humidité élevée (${lf.humidite}/3)`);
      if (typeof lf.niveau === "number" && (lf.niveau <= 0 || lf.niveau >= 125)) issues.push(`Liquide de frein — Niveau anormal (${lf.niveau}%)`);
      
      // Liquide de refroidissement
      const lr = d.habitacle?.liquideRefroidissement || {};
      if (lr?.aCompleter) issues.push("Liquide de refroidissement — À compléter");
      if (typeof lr.niveau === "number" && (lr.niveau <= 0 || lr.niveau >= 125)) issues.push(`Liquide de refroidissement — Niveau anormal (${lr.niveau}%)`);
      
      // Huile moteur
      const huile = d.habitacle?.huile || {};
      if (typeof huile.niveau === "number" && huile.niveau <= 0) issues.push(`Huile moteur — Sous mini (${huile.niveau}%)`);
      
      // Direction assistée
      const da = d.habitacle?.dirAssistee;
      if (da && da.type !== "Non equipe" && da.type !== "Non mesurable" && typeof da.niveau === "number" && da.niveau <= 0)
        issues.push(`Direction assistée — Sous mini (${da.niveau}%)`);
      
      // Divers
      if (d.habitacle?.courroieAccessoire && d.habitacle.courroieAccessoire !== "bon") issues.push(`Courroie accessoire — ${d.habitacle.courroieAccessoire}`);
      if (d.habitacle?.etatBatterie && d.habitacle.etatBatterie !== "bon") issues.push(`Batterie — ${d.habitacle.etatBatterie}`);
      const vchg = parseFloat(d.habitacle?.tensionChargeV || "0");
      if (!isNaN(vchg) && vchg > 0 && (vchg < 13.5 || vchg > 15)) issues.push(`Circuit de charge — Tension atypique (${vchg}V)`);
      if (d.habitacle?.circuitChargeRemarque) issues.push(`Circuit de charge — Remarque: ${d.habitacle.circuitChargeRemarque}`);
    } catch {}

    // ===== Organes de sécurité =====
    try {
      const av = d.securite?.avant || {}; 
      const ar = d.securite?.arriere || {};
      const r5 = (n:any) => typeof n === "number" && n <= 50;
      const wear = (s:any) => !!s && s !== "bon";
      
      if (wear(av.amortisseur)) issues.push(`Sécurité AV — Amortisseur: ${av.amortisseur}`);
      if (wear(av.coupelle)) issues.push(`Sécurité AV — Coupelle: ${av.coupelle}`);
      if (r5(av.disque)) issues.push(`Sécurité AV — Disque: ${av.disque}%`);
      if (r5(av.plaquettes)) issues.push(`Sécurité AV — Plaquettes: ${av.plaquettes}%`);
      ["flexible","palier","rotule","soufflet","roulement","triangle","cardan"].forEach((k:string) => { 
        if (wear(av[k])) issues.push(`Sécurité AV — ${k}: ${av[k]}`); 
      });
      
      if (wear(ar.amortisseur)) issues.push(`Sécurité AR — Amortisseur: ${ar.amortisseur}`);
      if (ar.equipementDisque === "equipé" && r5(ar.disque)) issues.push(`Sécurité AR — Disque: ${ar.disque}%`);
      if (ar.equipementPlaquettes === "equipé" && r5(ar.plaquettes)) issues.push(`Sécurité AR — Plaquettes: ${ar.plaquettes}%`);
      if (ar.equipementKitFrein === "equipé" && wear(ar.kitFrein)) issues.push(`Sécurité AR — Kit frein: ${ar.kitFrein}`);
      if (ar.equipementTambours === "equipé" && wear(ar.tambours)) issues.push(`Sécurité AR — Tambours: ${ar.tambours}`);
      if (wear(ar.roulement)) issues.push(`Sécurité AR — Roulement: ${ar.roulement}`);
      if (wear(ar.flexible)) issues.push(`Sécurité AR — Flexible: ${ar.flexible}`);
      if (wear(ar.bras)) issues.push(`Sécurité AR — Bras/Train AR: ${ar.bras}`);
      if (wear(ar.echappement)) issues.push(`Sécurité AR — Échappement: ${ar.echappement}`);
    } catch {}

    return issues;
  };

  const addHeader = (doc: jsPDF, pageNumber: number) => {
    const pageW = doc.internal.pageSize.getWidth();
    
    // Header avec dégradé bleu professionnel
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, pageW, 40, "F");
    
    // Ligne décorative
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 35, pageW, 5, "F");
    
    // Logo/Icône (cercle blanc avec initiales)
    doc.setFillColor(255, 255, 255);
    doc.circle(25, 20, 12, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 58, 138);
    doc.text("AD", 25, 24, { align: "center" });
    
    // Nom du garage
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text(pdfConfig.garageName, 45, 18);
    
    // Titre du rapport
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(pdfConfig.reportTitle, 45, 28);
    
    // Numéro de page et date
    doc.setFontSize(10);
    doc.text(`Page ${pageNumber}`, pageW - 15, 15, { align: "right" });
    doc.text(`${new Date(pdfConfig.reportDate).toLocaleDateString('fr-FR')}`, pageW - 15, 25, { align: "right" });
    
    return 50; // Retourne la position Y après l'en-tête
  };

  const generatePDF = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    let currentY = addHeader(doc, 1);

    // Informations du garage (encadré professionnel)
    doc.setFillColor(248, 250, 252);
    doc.rect(10, currentY, pageW - 20, 25, "F");
    doc.setDrawColor(226, 232, 240);
    doc.rect(10, currentY, pageW - 20, 25, "S");
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    const garageInfo = [
      pdfConfig.garageAddress,
      `Tél: ${pdfConfig.garagePhone} | Email: ${pdfConfig.garageEmail}`,
      `SIRET: ${pdfConfig.siret}`
    ];
    garageInfo.forEach((info, i) => {
      doc.text(info, 15, currentY + 8 + (i * 5));
    });
    
    currentY += 35;

    // Section Client et Véhicule (côte à côte avec design moderne)
    const sectionHeight = 55;
    
    // Client
    doc.setFillColor(239, 246, 255);
    doc.rect(10, currentY, (pageW - 30) / 2, sectionHeight, "F");
    doc.setDrawColor(147, 197, 253);
    doc.rect(10, currentY, (pageW - 30) / 2, sectionHeight, "S");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 64, 175);
    doc.text("👤 INFORMATIONS CLIENT", 15, currentY + 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    
    const clientInfo = [
      `${actualClient?.nom || "-"} ${actualClient?.prenom || ""}`,
      actualClient?.societe || "",
      actualClient?.adresse || "-",
      `${actualClient?.codePostal || "-"}`,
      actualClient?.telephone || "-",
      actualClient?.email || "-"
    ];
    
    clientInfo.forEach((info, i) => {
      if (info && info !== "-" && info.trim()) {
        doc.text(info, 15, currentY + 20 + (i * 5));
      }
    });
    
    // Véhicule
    const vehiculeX = 15 + (pageW - 30) / 2;
    doc.setFillColor(254, 249, 195);
    doc.rect(vehiculeX, currentY, (pageW - 30) / 2, sectionHeight, "F");
    doc.setDrawColor(251, 191, 36);
    doc.rect(vehiculeX, currentY, (pageW - 30) / 2, sectionHeight, "S");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(180, 83, 9);
    doc.text("🚗 INFORMATIONS VÉHICULE", vehiculeX + 5, currentY + 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    
    const vehiculeInfo = [
      `${actualVehicule?.immatriculation || "-"}`,
      `${actualVehicule?.marque || "-"} ${actualVehicule?.modele || ""}`,
      actualVehicule?.motorisation || "-",
      actualVehicule?.vin || "-",
      actualVehicule?.miseEnCirculation || "-",
      `${actualDiagnostic?.general?.kilometrage || "-"} km`
    ];
    
    vehiculeInfo.forEach((info, i) => {
      if (info && info !== "-" && info.trim()) {
        doc.text(info, vehiculeX + 5, currentY + 20 + (i * 5));
      }
    });
    
    currentY += sectionHeight + 20;

    // Diagnostic détaillé avec sections organisées
    const allIssues = collectAllIssues();
    
    if (allIssues.length > 0) {
      // Titre section diagnostic
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(30, 58, 138);
      doc.text("🔍 DIAGNOSTIC DÉTAILLÉ", 15, currentY);
      
      // Ligne décorative
      doc.setDrawColor(59, 130, 246);
      doc.setLineWidth(0.5);
      doc.line(15, currentY + 3, pageW - 15, currentY + 3);
      
      currentY += 15;
      
      // Grouper les défauts par catégorie
      const exterieurIssues = allIssues.filter(issue => 
        issue.includes("Carrosserie") || issue.includes("Vitrage") || 
        issue.includes("Feux") || issue.includes("Pneus") || issue.includes("Plaque")
      );
      
      const habitacleIssues = allIssues.filter(issue => 
        issue.includes("Voyant") || issue.includes("Liquide") || 
        issue.includes("Huile") || issue.includes("Direction") || 
        issue.includes("Batterie") || issue.includes("Circuit")
      );
      
      const securiteIssues = allIssues.filter(issue => 
        issue.includes("Sécurité")
      );
      
      const addIssueSection = (title: string, issues: string[], color: number[]) => {
        if (issues.length === 0) return;
        
        if (currentY > pageH - 60) {
          doc.addPage();
          currentY = addHeader(doc, doc.getNumberOfPages());
        }
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...color);
        doc.text(title, 15, currentY);
        currentY += 8;
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        
        issues.forEach(issue => {
          if (currentY > pageH - 30) {
            doc.addPage();
            currentY = addHeader(doc, doc.getNumberOfPages());
          }
          
          const wrapped = doc.splitTextToSize(`• ${issue}`, pageW - 40);
          doc.text(wrapped, 20, currentY);
          currentY += wrapped.length * 4 + 2;
        });
        
        currentY += 5;
      };
      
      addIssueSection("Extérieur", exterieurIssues, [220, 38, 38]);
      addIssueSection("Habitacle & Moteur", habitacleIssues, [245, 158, 11]);
      addIssueSection("Organes de Sécurité", securiteIssues, [239, 68, 68]);
      
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(34, 197, 94);
      doc.text("✅ Aucune anomalie majeure détectée lors du diagnostic.", 15, currentY);
      currentY += 15;
    }

    // Recommandations si présentes
    if (pdfConfig.includeRecommendations && actualDiagnostic?.conclusion?.recommandations) {
      if (currentY > pageH - 80) {
        doc.addPage();
        currentY = addHeader(doc, doc.getNumberOfPages());
      }
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 58, 138);
      doc.text("💡 RECOMMANDATIONS", 15, currentY);
      doc.setDrawColor(59, 130, 246);
      doc.line(15, currentY + 3, pageW - 15, currentY + 3);
      currentY += 12;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const recommendations = doc.splitTextToSize(actualDiagnostic.conclusion.recommandations, pageW - 30);
      doc.text(recommendations, 15, currentY);
      currentY += recommendations.length * 5 + 10;
    }

    // Notes personnalisées
    if (pdfConfig.customNotes) {
      if (currentY > pageH - 60) {
        doc.addPage();
        currentY = addHeader(doc, doc.getNumberOfPages());
      }
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 58, 138);
      doc.text("📝 NOTES COMPLÉMENTAIRES", 15, currentY);
      doc.setDrawColor(59, 130, 246);
      doc.line(15, currentY + 3, pageW - 15, currentY + 3);
      currentY += 12;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const notes = doc.splitTextToSize(pdfConfig.customNotes, pageW - 30);
      doc.text(notes, 15, currentY);
      currentY += notes.length * 5 + 15;
    }

    // SCORE GLOBAL EN BAS (nouvelle page si nécessaire)
    if (currentY > pageH - 100) {
      doc.addPage();
      currentY = addHeader(doc, doc.getNumberOfPages());
    }
    
    // Encadré pour le score global
    const scoreBoxHeight = 60;
    doc.setFillColor(248, 250, 252);
    doc.rect(15, currentY, pageW - 30, scoreBoxHeight, "F");
    doc.setDrawColor(148, 163, 184);
    doc.rect(15, currentY, pageW - 30, scoreBoxHeight, "S");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text("📊 ÉVALUATION GLOBALE", pageW / 2, currentY + 15, { align: "center" });
    
    // Score avec couleur et barre de progression
    const scoreColor = globalScore >= 30 ? [34, 197, 94] : globalScore >= 20 ? [245, 158, 11] : [239, 68, 68];
    doc.setFontSize(36);
    doc.setTextColor(...scoreColor);
    doc.text(`${globalScore}`, pageW / 2 - 15, currentY + 35, { align: "center" });
    
    doc.setFontSize(18);
    doc.setTextColor(100, 116, 139);
    doc.text("/40", pageW / 2 + 5, currentY + 35);
    
    // Barre de progression
    const barWidth = 100;
    const barHeight = 8;
    const barX = (pageW - barWidth) / 2;
    const barY = currentY + 42;
    
    doc.setFillColor(226, 232, 240);
    doc.rect(barX, barY, barWidth, barHeight, "F");
    
    doc.setFillColor(...scoreColor);
    doc.rect(barX, barY, (globalScore / 40) * barWidth, barHeight, "F");
    
    // Texte d'évaluation
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(71, 85, 105);
    const scoreText = globalScore >= 30 ? "Excellent état général" : 
                     globalScore >= 20 ? "État correct, quelques points d'attention" : 
                     "Attention requise, maintenance recommandée";
    doc.text(scoreText, pageW / 2, currentY + 55, { align: "center" });

    // Signature et footer
    currentY = pageH - 40;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text("Diagnostic réalisé par:", 15, currentY);
    doc.setFont("helvetica", "normal");
    doc.text(`${pdfConfig.inspectorName} - ${pdfConfig.inspectorTitle}`, 15, currentY + 6);
    
    // Footer professionnel
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Rapport généré par AutoDiag360 le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 15, pageH - 10);
    doc.text(`Document confidentiel - ${pdfConfig.garageName}`, pageW - 15, pageH - 10, { align: "right" });

    // Sauvegarde dans l'historique avec horodatage
    saveToHistory();
    
    // Téléchargement
    const fileName = `diagnostic-${actualVehicule?.immatriculation || "vehicule"}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  const saveToHistory = () => {
    try {
      const reports = Store.reports();
      const newReport = {
        id: "r_" + Math.random().toString(36).slice(2),
        createdAt: new Date().toISOString(),
        client: actualClient,
        vehicule: actualVehicule,
        diagnostic: actualDiagnostic,
        score20: globalScore,
        scoreMax: 40,
        pdfConfig,
        summary: {
          clientName: `${actualClient?.nom || ""} ${actualClient?.prenom || ""}`.trim() || "Client inconnu",
          vehicleInfo: `${actualVehicule?.marque || ""} ${actualVehicule?.modele || ""}`.trim() || "Véhicule inconnu",
          immatriculation: actualVehicule?.immatriculation || "Non renseigné",
          totalIssues: collectAllIssues().length,
          globalScore: globalScore
        }
      };
      reports.push(newReport);
      Store.saveReports(reports);
      
      // Nettoyer les brouillons après sauvegarde
      localStorage.removeItem("draft_client");
      localStorage.removeItem("draft_vehicule");
      localStorage.removeItem("draft_diagnostic");
      localStorage.removeItem("draft_pdf_config");
      localStorage.removeItem("draft_score40");
      
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* En-tête moderne */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📄 Édition du Rapport PDF</h1>
          <p className="text-gray-600">Personnalisez et générez votre rapport de diagnostic professionnel</p>
        </div>

        {/* Configuration du rapport */}
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              ⚙️ Configuration du Rapport PDF
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="garageName" className="text-sm font-semibold text-gray-700">Nom du garage</Label>
                <Input
                  id="garageName"
                  value={pdfConfig.garageName}
                  onChange={(e) => updateConfig("garageName", e.target.value)}
                  placeholder="Mon Garage"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="siret" className="text-sm font-semibold text-gray-700">SIRET</Label>
                <Input
                  id="siret"
                  value={pdfConfig.siret}
                  onChange={(e) => updateConfig("siret", e.target.value)}
                  placeholder="12345678901234"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="garageAddress" className="text-sm font-semibold text-gray-700">Adresse du garage</Label>
                <Input
                  id="garageAddress"
                  value={pdfConfig.garageAddress}
                  onChange={(e) => updateConfig("garageAddress", e.target.value)}
                  placeholder="123 Rue de l'Automobile, 75000 Paris"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="garagePhone" className="text-sm font-semibold text-gray-700">Téléphone</Label>
                <Input
                  id="garagePhone"
                  value={pdfConfig.garagePhone}
                  onChange={(e) => updateConfig("garagePhone", e.target.value)}
                  placeholder="01 23 45 67 89"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="garageEmail" className="text-sm font-semibold text-gray-700">Email</Label>
                <Input
                  id="garageEmail"
                  type="email"
                  value={pdfConfig.garageEmail}
                  onChange={(e) => updateConfig("garageEmail", e.target.value)}
                  placeholder="contact@mongarage.fr"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reportDate" className="text-sm font-semibold text-gray-700">Date du rapport</Label>
                <Input
                  id="reportDate"
                  type="date"
                  value={pdfConfig.reportDate}
                  onChange={(e) => updateConfig("reportDate", e.target.value)}
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="inspectorName" className="text-sm font-semibold text-gray-700">Nom du technicien</Label>
                <Input
                  id="inspectorName"
                  value={pdfConfig.inspectorName}
                  onChange={(e) => updateConfig("inspectorName", e.target.value)}
                  placeholder="Jean Dupont"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="inspectorTitle" className="text-sm font-semibold text-gray-700">Titre/Fonction</Label>
                <Input
                  id="inspectorTitle"
                  value={pdfConfig.inspectorTitle}
                  onChange={(e) => updateConfig("inspectorTitle", e.target.value)}
                  placeholder="Technicien Expert"
                  className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reportTitle" className="text-sm font-semibold text-gray-700">Titre du rapport</Label>
              <Input
                id="reportTitle"
                value={pdfConfig.reportTitle}
                onChange={(e) => updateConfig("reportTitle", e.target.value)}
                placeholder="Rapport de Diagnostic Automobile"
                className="border-2 border-gray-200 focus:border-blue-500 rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customNotes" className="text-sm font-semibold text-gray-700">Notes complémentaires</Label>
              <textarea
                id="customNotes"
                value={pdfConfig.customNotes}
                onChange={(e) => updateConfig("customNotes", e.target.value)}
                placeholder="Ajoutez ici des notes spécifiques à ce diagnostic..."
                className="w-full p-3 border-2 border-gray-200 focus:border-blue-500 rounded-lg min-h-[100px] resize-vertical"
              />
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pdfConfig.includePhotos}
                  onChange={(e) => updateConfig("includePhotos", e.target.checked)}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Inclure les photos (si disponibles)</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pdfConfig.includeRecommendations}
                  onChange={(e) => updateConfig("includeRecommendations", e.target.checked)}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Inclure les recommandations</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Aperçu du contenu */}
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              👁️ Aperçu du Contenu
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Informations client */}
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                <h4 className="font-bold text-blue-800 text-lg mb-4 flex items-center gap-2">
                  👤 Client
                </h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Nom:</strong> {actualClient?.nom || "-"} {actualClient?.prenom || ""}</p>
                  <p><strong>Société:</strong> {actualClient?.societe || "-"}</p>
                  <p><strong>Adresse:</strong> {actualClient?.adresse || "-"}</p>
                  <p><strong>Téléphone:</strong> {actualClient?.telephone || "-"}</p>
                  <p><strong>Email:</strong> {actualClient?.email || "-"}</p>
                </div>
              </div>

              {/* Informations véhicule */}
              <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
                <h4 className="font-bold text-yellow-800 text-lg mb-4 flex items-center gap-2">
                  🚗 Véhicule
                </h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Immatriculation:</strong> {actualVehicule?.immatriculation || "-"}</p>
                  <p><strong>Marque:</strong> {actualVehicule?.marque || "-"}</p>
                  <p><strong>Modèle:</strong> {actualVehicule?.modele || "-"}</p>
                  <p><strong>Motorisation:</strong> {actualVehicule?.motorisation || "-"}</p>
                  <p><strong>VIN:</strong> {actualVehicule?.vin || "-"}</p>
                  <p><strong>Kilométrage:</strong> {actualDiagnostic?.general?.kilometrage || "-"} km</p>
                </div>
              </div>
            </div>

            {/* Score global */}
            <div className="mt-8 p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <h4 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
                📊 Évaluation Globale
              </h4>
              <div className="flex items-center gap-6">
                <div className="text-4xl font-bold text-center">
                  <span className={`${globalScore >= 30 ? 'text-green-600' : globalScore >= 20 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {globalScore}
                  </span>
                  <span className="text-gray-500 text-2xl">/40</span>
                </div>
                <div className="flex-1">
                  <div className="bg-gray-200 h-4 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        globalScore >= 30 ? 'bg-green-500' : 
                        globalScore >= 20 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${(globalScore / 40) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {globalScore >= 30 ? "Excellent état général" : 
                     globalScore >= 20 ? "État correct, quelques points d'attention" : 
                     "Attention requise, maintenance recommandée"}
                  </p>
                </div>
              </div>
            </div>

            {/* Défauts détectés */}
            <div className="mt-8 p-6 bg-red-50 rounded-xl border border-red-200">
              <h4 className="font-bold text-red-800 text-lg mb-4 flex items-center gap-2">
                ⚠️ Défauts Détectés
              </h4>
              {collectAllIssues().length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {collectAllIssues().map((issue, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-red-500 font-bold">•</span>
                      <span className="text-gray-700">{issue}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-green-700 font-medium">✅ Aucune anomalie majeure détectée.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-center pb-8">
          <Button
            onClick={() => navigate("/diagnostic")}
            className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-105"
          >
            ← Retour au diagnostic
          </Button>
          
          <Button
            onClick={generatePDF}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-12 py-3 rounded-xl font-bold text-lg shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            📄 Générer & Télécharger PDF
          </Button>
        </div>
      </div>
    </div>
  );
}