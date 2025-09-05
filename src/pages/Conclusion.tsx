import Layout from "../components/Layout";
import { exportConclusionPDF, exportProPDF } from "../utils/pdfExporter";

interface ConclusionProps {
  client: any;
  vehicule: any;
  diagnostic: any;
}

export default function Conclusion({ client, vehicule, diagnostic }: ConclusionProps) {
  return (
    <Layout title="Conclusion">
      <h2 className="text-xl font-bold mb-4">Résumé de l’inspection</h2>

      <div className="space-y-2 mb-6">
        <p><strong>Client :</strong> {client.nom} {client.prenom}</p>
        <p><strong>Véhicule :</strong> {vehicule.marque} {vehicule.modele} ({vehicule.immatriculation})</p>
      </div>

      <button
        className="btn"
        onClick={() => exportConclusionPDF(client, vehicule, diagnostic)}
      >
        📄 Exporter en PDF
      </button>
      <button onClick={() => exportProPDF(getDraft("draft_client") || client, getDraft("draft_vehicule") || vehicule, JSON.parse(localStorage.getItem("draft_diagnostic") || "{}"))} className="px-4 py-2 bg-black text-white rounded shadow hover:opacity-90">
        ✨ Exporter le PDF (Pro)
      </button>
    </Layout>
  );
}
