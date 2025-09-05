import React, { useState, useEffect } from "react";
import { Store, type ReportItem, type ClientItem, type VehiculeItem } from "../lib/store";
import { Card, CardHeader, CardContent, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

export default function HistoriquePage() {
  const [activeTab, setActiveTab] = useState<"diagnostics" | "clients" | "vehicules">("diagnostics");
  
  // États pour les diagnostics
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  
  // États pour les clients
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [selectedClient, setSelectedClient] = useState<ClientItem | null>(null);
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null);
  
  // États pour les véhicules
  const [vehicules, setVehicules] = useState<VehiculeItem[]>([]);
  const [selectedVehicule, setSelectedVehicule] = useState<VehiculeItem | null>(null);
  const [editingVehicule, setEditingVehicule] = useState<VehiculeItem | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allReports = Store.reports();
    const sortedReports = allReports.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setReports(sortedReports);
    
    const allClients = Store.clients();
    const sortedClients = allClients.sort((a, b) => 
      new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
    );
    setClients(sortedClients);
    
    const allVehicules = Store.vehicules();
    const sortedVehicules = allVehicules.sort((a, b) => 
      new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
    );
    setVehicules(sortedVehicules);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('fr-FR'),
      time: date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const getScoreColor = (score: number, maxScore: number = 40) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 75) return "text-green-600 bg-green-100";
    if (percentage >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getScoreLabel = (score: number, maxScore: number = 40) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 75) return "Excellent";
    if (percentage >= 50) return "Correct";
    return "Attention";
  };

  // Fonctions pour les diagnostics
  const deleteReport = (reportId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce diagnostic ?")) return;
    
    const updatedReports = reports.filter(r => r.id !== reportId);
    Store.saveReports(updatedReports);
    setReports(updatedReports);
    
    if (selectedReport?.id === reportId) {
      setSelectedReport(null);
    }
  };

  const archiveReport = (reportId: string) => {
    const updatedReports = reports.map(r => 
      r.id === reportId ? { ...r, archived: true } : r
    );
    Store.saveReports(updatedReports);
    setReports(updatedReports);
  };

  // Fonctions pour les clients
  const saveClient = (clientData: Partial<ClientItem>) => {
    if (editingClient) {
      // Modification
      const updatedClients = clients.map(c => 
        c.id === editingClient.id 
          ? { ...c, ...clientData, updatedAt: new Date().toISOString() }
          : c
      );
      Store.saveClients(updatedClients);
      setClients(updatedClients);
    } else {
      // Création
      const newClient: ClientItem = {
        id: "c_" + Math.random().toString(36).slice(2),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...clientData
      } as ClientItem;
      const updatedClients = [newClient, ...clients];
      Store.saveClients(updatedClients);
      setClients(updatedClients);
    }
    setEditingClient(null);
  };

  const deleteClient = (clientId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce client ?")) return;
    
    const updatedClients = clients.filter(c => c.id !== clientId);
    Store.saveClients(updatedClients);
    setClients(updatedClients);
    
    if (selectedClient?.id === clientId) {
      setSelectedClient(null);
    }
  };

  // Fonctions pour les véhicules
  const saveVehicule = (vehiculeData: Partial<VehiculeItem>) => {
    if (editingVehicule) {
      // Modification
      const updatedVehicules = vehicules.map(v => 
        v.id === editingVehicule.id 
          ? { ...v, ...vehiculeData, updatedAt: new Date().toISOString() }
          : v
      );
      Store.saveVehicules(updatedVehicules);
      setVehicules(updatedVehicules);
    } else {
      // Création
      const newVehicule: VehiculeItem = {
        id: "v_" + Math.random().toString(36).slice(2),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...vehiculeData
      } as VehiculeItem;
      const updatedVehicules = [newVehicule, ...vehicules];
      Store.saveVehicules(updatedVehicules);
      setVehicules(updatedVehicules);
    }
    setEditingVehicule(null);
  };

  const deleteVehicule = (vehiculeId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce véhicule ?")) return;
    
    const updatedVehicules = vehicules.filter(v => v.id !== vehiculeId);
    Store.saveVehicules(updatedVehicules);
    setVehicules(updatedVehicules);
    
    if (selectedVehicule?.id === vehiculeId) {
      setSelectedVehicule(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📚 Gestion & Historique</h1>
          <p className="text-gray-600">Gérez vos clients, véhicules et consultez l'historique des diagnostics</p>
        </div>

        {/* Navigation par onglets */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg">
            <button
              onClick={() => setActiveTab("diagnostics")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                activeTab === "diagnostics"
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-blue-50"
              }`}
            >
              📊 Diagnostics ({reports.length})
            </button>
            <button
              onClick={() => setActiveTab("clients")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                activeTab === "clients"
                  ? "bg-green-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-green-50"
              }`}
            >
              👤 Clients ({clients.length})
            </button>
            <button
              onClick={() => setActiveTab("vehicules")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                activeTab === "vehicules"
                  ? "bg-orange-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-orange-50"
              }`}
            >
              🚗 Véhicules ({vehicules.length})
            </button>
          </div>
        </div>

        {/* Contenu selon l'onglet actif */}
        {activeTab === "diagnostics" && (
          <DiagnosticsTab 
            reports={reports}
            selectedReport={selectedReport}
            setSelectedReport={setSelectedReport}
            deleteReport={deleteReport}
            archiveReport={archiveReport}
            formatDate={formatDate}
            getScoreColor={getScoreColor}
            getScoreLabel={getScoreLabel}
          />
        )}

        {activeTab === "clients" && (
          <ClientsTab
            clients={clients}
            selectedClient={selectedClient}
            setSelectedClient={setSelectedClient}
            editingClient={editingClient}
            setEditingClient={setEditingClient}
            saveClient={saveClient}
            deleteClient={deleteClient}
            formatDate={formatDate}
          />
        )}

        {activeTab === "vehicules" && (
          <VehiculesTab
            vehicules={vehicules}
            clients={clients}
            selectedVehicule={selectedVehicule}
            setSelectedVehicule={setSelectedVehicule}
            editingVehicule={editingVehicule}
            setEditingVehicule={setEditingVehicule}
            saveVehicule={saveVehicule}
            deleteVehicule={deleteVehicule}
            formatDate={formatDate}
          />
        )}
      </div>
    </div>
  );
}

// Composant pour l'onglet Diagnostics
function DiagnosticsTab({ 
  reports, selectedReport, setSelectedReport, deleteReport, archiveReport, 
  formatDate, getScoreColor, getScoreLabel 
}: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Liste des diagnostics */}
      <div className="lg:col-span-2">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              📋 Historique des Diagnostics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {reports.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun diagnostic enregistré</h3>
                <p className="text-gray-500">Vos diagnostics apparaîtront ici une fois générés</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {reports.map((report) => {
                  const { date, time } = formatDate(report.createdAt);
                  const score = report.score20 || 0;
                  const maxScore = report.scoreMax || 40;
                  
                  return (
                    <div
                      key={report.id}
                      className={`p-6 hover:bg-blue-50 cursor-pointer transition-all duration-200 ${
                        selectedReport?.id === report.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                      onClick={() => setSelectedReport(report)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-800">
                              {report.summary?.clientName || `${report.client?.nom || ""} ${report.client?.prenom || ""}`.trim() || "Client inconnu"}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getScoreColor(score, maxScore)}`}>
                              {getScoreLabel(score, maxScore)}
                            </span>
                          </div>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <p className="flex items-center gap-2">
                              <span className="font-medium">🚗</span>
                              {report.summary?.vehicleInfo || `${report.vehicule?.marque || ""} ${report.vehicule?.modele || ""}`.trim() || "Véhicule inconnu"}
                              {report.summary?.immatriculation && (
                                <span className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                                  {report.summary.immatriculation}
                                </span>
                              )}
                            </p>
                            <p className="flex items-center gap-2">
                              <span className="font-medium">📅</span>
                              {date} à {time}
                            </p>
                            {report.summary?.totalIssues !== undefined && (
                              <p className="flex items-center gap-2">
                                <span className="font-medium">⚠️</span>
                                {report.summary.totalIssues} défaut{report.summary.totalIssues > 1 ? 's' : ''} détecté{report.summary.totalIssues > 1 ? 's' : ''}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-2xl font-bold text-gray-800">
                              {score}<span className="text-lg text-gray-500">/{maxScore}</span>
                            </div>
                            <div className="w-16 bg-gray-200 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  score >= 30 ? 'bg-green-500' : 
                                  score >= 20 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${(score / maxScore) * 100}%` }}
                              />
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                archiveReport(report.id);
                              }}
                              className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-lg text-xs"
                              title="Archiver ce diagnostic"
                            >
                              📦
                            </Button>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteReport(report.id);
                              }}
                              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs"
                              title="Supprimer ce diagnostic"
                            >
                              🗑️
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Détails du diagnostic sélectionné */}
      <div className="lg:col-span-1">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm sticky top-6">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              🔍 Détails du Diagnostic
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!selectedReport ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">👆</div>
                <p className="text-gray-500">Sélectionnez un diagnostic pour voir les détails</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Informations générales */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    📊 Informations Générales
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Date:</strong> {formatDate(selectedReport.createdAt).date}</p>
                    <p><strong>Heure:</strong> {formatDate(selectedReport.createdAt).time}</p>
                    <p><strong>Score:</strong> {selectedReport.score20 || 0}/{selectedReport.scoreMax || 40}</p>
                    <p><strong>Kilométrage:</strong> {selectedReport.diagnostic?.general?.kilometrage || "Non renseigné"} km</p>
                  </div>
                </div>

                {/* Client */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    👤 Client
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Nom:</strong> {selectedReport.client?.nom || "-"} {selectedReport.client?.prenom || ""}</p>
                    <p><strong>Société:</strong> {selectedReport.client?.societe || "-"}</p>
                    <p><strong>Téléphone:</strong> {selectedReport.client?.telephone || "-"}</p>
                    <p><strong>Email:</strong> {selectedReport.client?.email || "-"}</p>
                  </div>
                </div>

                {/* Véhicule */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    🚗 Véhicule
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Immatriculation:</strong> {selectedReport.vehicule?.immatriculation || "-"}</p>
                    <p><strong>Marque:</strong> {selectedReport.vehicule?.marque || "-"}</p>
                    <p><strong>Modèle:</strong> {selectedReport.vehicule?.modele || "-"}</p>
                    <p><strong>Motorisation:</strong> {selectedReport.vehicule?.motorisation || "-"}</p>
                    <p><strong>VIN:</strong> {selectedReport.vehicule?.vin || "-"}</p>
                  </div>
                </div>

                {/* Observations */}
                {selectedReport.diagnostic?.conclusion?.observations && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      📝 Observations
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                      {selectedReport.diagnostic.conclusion.observations}
                    </p>
                  </div>
                )}

                {/* Recommandations */}
                {selectedReport.diagnostic?.conclusion?.recommandations && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      💡 Recommandations
                    </h4>
                    <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                      {selectedReport.diagnostic.conclusion.recommandations}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => {
                      alert("Fonctionnalité de régénération PDF à implémenter");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg mb-3"
                  >
                    📄 Régénérer le PDF
                  </Button>
                  
                  <Button
                    onClick={() => deleteReport(selectedReport.id)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                  >
                    🗑️ Supprimer ce diagnostic
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Composant pour l'onglet Clients
function ClientsTab({ 
  clients, selectedClient, setSelectedClient, editingClient, setEditingClient, 
  saveClient, deleteClient, formatDate 
}: any) {
  const [formData, setFormData] = useState({
    nom: "", prenom: "", societe: "", adresse: "", codePostal: "", email: "", telephone: ""
  });

  useEffect(() => {
    if (editingClient) {
      setFormData({
        nom: editingClient.nom || "",
        prenom: editingClient.prenom || "",
        societe: editingClient.societe || "",
        adresse: editingClient.adresse || "",
        codePostal: editingClient.codePostal || "",
        email: editingClient.email || "",
        telephone: editingClient.telephone || ""
      });
    } else {
      setFormData({
        nom: "", prenom: "", societe: "", adresse: "", codePostal: "", email: "", telephone: ""
      });
    }
  }, [editingClient]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveClient(formData);
    setFormData({
      nom: "", prenom: "", societe: "", adresse: "", codePostal: "", email: "", telephone: ""
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Liste des clients */}
      <div className="lg:col-span-2">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              👥 Gestion des Clients
              <Button
                onClick={() => setEditingClient({})}
                className="ml-auto bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg"
              >
                + Nouveau Client
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {clients.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">👤</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun client enregistré</h3>
                <p className="text-gray-500">Ajoutez votre premier client</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {clients.map((client) => {
                  const { date } = formatDate(client.updatedAt || client.createdAt);
                  
                  return (
                    <div
                      key={client.id}
                      className={`p-6 hover:bg-green-50 cursor-pointer transition-all duration-200 ${
                        selectedClient?.id === client.id ? 'bg-green-50 border-l-4 border-green-500' : ''
                      }`}
                      onClick={() => setSelectedClient(client)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800 mb-2">
                            {client.nom} {client.prenom}
                          </h3>
                          <div className="text-sm text-gray-600 space-y-1">
                            {client.societe && (
                              <p className="flex items-center gap-2">
                                <span className="font-medium">🏢</span>
                                {client.societe}
                              </p>
                            )}
                            <p className="flex items-center gap-2">
                              <span className="font-medium">📧</span>
                              {client.email}
                            </p>
                            <p className="flex items-center gap-2">
                              <span className="font-medium">📞</span>
                              {client.telephone}
                            </p>
                            <p className="flex items-center gap-2">
                              <span className="font-medium">📅</span>
                              Modifié le {date}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingClient(client);
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg text-xs"
                            title="Modifier ce client"
                          >
                            ✏️
                          </Button>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteClient(client.id);
                            }}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs"
                            title="Supprimer ce client"
                          >
                            🗑️
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Formulaire d'édition ou détails */}
      <div className="lg:col-span-1">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm sticky top-6">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              {editingClient ? "✏️ Édition Client" : "👁️ Détails Client"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {editingClient ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="nom">Nom *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({...formData, nom: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="prenom">Prénom *</Label>
                  <Input
                    id="prenom"
                    value={formData.prenom}
                    onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="societe">Société</Label>
                  <Input
                    id="societe"
                    value={formData.societe}
                    onChange={(e) => setFormData({...formData, societe: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="adresse">Adresse *</Label>
                  <Input
                    id="adresse"
                    value={formData.adresse}
                    onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="codePostal">Code Postal *</Label>
                  <Input
                    id="codePostal"
                    value={formData.codePostal}
                    onChange={(e) => setFormData({...formData, codePostal: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="telephone">Téléphone *</Label>
                  <Input
                    id="telephone"
                    value={formData.telephone}
                    onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                    💾 Enregistrer
                  </Button>
                  <Button 
                    type="button" 
                    onClick={() => setEditingClient(null)}
                    className="flex-1 bg-gray-500 hover:bg-gray-600"
                  >
                    ❌ Annuler
                  </Button>
                </div>
              </form>
            ) : selectedClient ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Informations personnelles</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Nom:</strong> {selectedClient.nom} {selectedClient.prenom}</p>
                    {selectedClient.societe && <p><strong>Société:</strong> {selectedClient.societe}</p>}
                    <p><strong>Adresse:</strong> {selectedClient.adresse}</p>
                    <p><strong>Code postal:</strong> {selectedClient.codePostal}</p>
                    <p><strong>Email:</strong> {selectedClient.email}</p>
                    <p><strong>Téléphone:</strong> {selectedClient.telephone}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Historique</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Créé le:</strong> {formatDate(selectedClient.createdAt).date}</p>
                    <p><strong>Modifié le:</strong> {formatDate(selectedClient.updatedAt || selectedClient.createdAt).date}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => setEditingClient(selectedClient)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg mb-3"
                  >
                    ✏️ Modifier ce client
                  </Button>
                  <Button
                    onClick={() => deleteClient(selectedClient.id)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                  >
                    🗑️ Supprimer ce client
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">👆</div>
                <p className="text-gray-500">Sélectionnez un client pour voir les détails</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Composant pour l'onglet Véhicules
function VehiculesTab({ 
  vehicules, clients, selectedVehicule, setSelectedVehicule, editingVehicule, setEditingVehicule, 
  saveVehicule, deleteVehicule, formatDate 
}: any) {
  const [formData, setFormData] = useState({
    clientId: "", marque: "", modele: "", motorisation: "", immatriculation: "", vin: "", miseEnCirculation: ""
  });

  useEffect(() => {
    if (editingVehicule) {
      setFormData({
        clientId: editingVehicule.clientId || "",
        marque: editingVehicule.marque || "",
        modele: editingVehicule.modele || "",
        motorisation: editingVehicule.motorisation || "",
        immatriculation: editingVehicule.immatriculation || "",
        vin: editingVehicule.vin || "",
        miseEnCirculation: editingVehicule.miseEnCirculation || ""
      });
    } else {
      setFormData({
        clientId: "", marque: "", modele: "", motorisation: "", immatriculation: "", vin: "", miseEnCirculation: ""
      });
    }
  }, [editingVehicule]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveVehicule(formData);
    setFormData({
      clientId: "", marque: "", modele: "", motorisation: "", immatriculation: "", vin: "", miseEnCirculation: ""
    });
  };

  const getClientName = (clientId: string) => {
    const client = clients.find((c: any) => c.id === clientId);
    return client ? `${client.nom} ${client.prenom}` : "Client inconnu";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Liste des véhicules */}
      <div className="lg:col-span-2">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              🚗 Gestion des Véhicules
              <Button
                onClick={() => setEditingVehicule({})}
                className="ml-auto bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg"
              >
                + Nouveau Véhicule
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {vehicules.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">🚗</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun véhicule enregistré</h3>
                <p className="text-gray-500">Ajoutez votre premier véhicule</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {vehicules.map((vehicule: any) => {
                  const { date } = formatDate(vehicule.updatedAt || vehicule.createdAt);
                  
                  return (
                    <div
                      key={vehicule.id}
                      className={`p-6 hover:bg-orange-50 cursor-pointer transition-all duration-200 ${
                        selectedVehicule?.id === vehicule.id ? 'bg-orange-50 border-l-4 border-orange-500' : ''
                      }`}
                      onClick={() => setSelectedVehicule(vehicule)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-800">
                              {vehicule.marque} {vehicule.modele}
                            </h3>
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                              {vehicule.immatriculation}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p className="flex items-center gap-2">
                              <span className="font-medium">⛽</span>
                              {vehicule.motorisation}
                            </p>
                            {vehicule.clientId && (
                              <p className="flex items-center gap-2">
                                <span className="font-medium">👤</span>
                                {getClientName(vehicule.clientId)}
                              </p>
                            )}
                            <p className="flex items-center gap-2">
                              <span className="font-medium">📅</span>
                              Modifié le {date}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingVehicule(vehicule);
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg text-xs"
                            title="Modifier ce véhicule"
                          >
                            ✏️
                          </Button>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteVehicule(vehicule.id);
                            }}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs"
                            title="Supprimer ce véhicule"
                          >
                            🗑️
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Formulaire d'édition ou détails */}
      <div className="lg:col-span-1">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm sticky top-6">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center gap-2">
              {editingVehicule ? "✏️ Édition Véhicule" : "👁️ Détails Véhicule"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {editingVehicule ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="clientId">Client propriétaire</Label>
                  <select
                    id="clientId"
                    value={formData.clientId}
                    onChange={(e) => setFormData({...formData, clientId: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">-- Sélectionner un client --</option>
                    {clients.map((client: any) => (
                      <option key={client.id} value={client.id}>
                        {client.nom} {client.prenom}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="marque">Marque *</Label>
                  <Input
                    id="marque"
                    value={formData.marque}
                    onChange={(e) => setFormData({...formData, marque: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="modele">Modèle *</Label>
                  <Input
                    id="modele"
                    value={formData.modele}
                    onChange={(e) => setFormData({...formData, modele: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="motorisation">Motorisation *</Label>
                  <select
                    id="motorisation"
                    value={formData.motorisation}
                    onChange={(e) => setFormData({...formData, motorisation: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="">-- Sélectionner --</option>
                    <option value="Essence">Essence</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybride">Hybride</option>
                    <option value="Hybride rechargeable">Hybride rechargeable</option>
                    <option value="Électrique">Électrique</option>
                    <option value="GNV">GNV</option>
                    <option value="GPL">GPL</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="immatriculation">Immatriculation *</Label>
                  <Input
                    id="immatriculation"
                    value={formData.immatriculation}
                    onChange={(e) => setFormData({...formData, immatriculation: e.target.value})}
                    placeholder="AA-123-BB"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="vin">VIN *</Label>
                  <Input
                    id="vin"
                    value={formData.vin}
                    onChange={(e) => setFormData({...formData, vin: e.target.value})}
                    placeholder="17 caractères"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="miseEnCirculation">Mise en circulation *</Label>
                  <Input
                    id="miseEnCirculation"
                    type="date"
                    value={formData.miseEnCirculation}
                    onChange={(e) => setFormData({...formData, miseEnCirculation: e.target.value})}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                    💾 Enregistrer
                  </Button>
                  <Button 
                    type="button" 
                    onClick={() => setEditingVehicule(null)}
                    className="flex-1 bg-gray-500 hover:bg-gray-600"
                  >
                    ❌ Annuler
                  </Button>
                </div>
              </form>
            ) : selectedVehicule ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Informations véhicule</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Marque:</strong> {selectedVehicule.marque}</p>
                    <p><strong>Modèle:</strong> {selectedVehicule.modele}</p>
                    <p><strong>Motorisation:</strong> {selectedVehicule.motorisation}</p>
                    <p><strong>Immatriculation:</strong> {selectedVehicule.immatriculation}</p>
                    <p><strong>VIN:</strong> {selectedVehicule.vin}</p>
                    <p><strong>Mise en circulation:</strong> {selectedVehicule.miseEnCirculation}</p>
                    {selectedVehicule.clientId && (
                      <p><strong>Propriétaire:</strong> {getClientName(selectedVehicule.clientId)}</p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Historique</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Créé le:</strong> {formatDate(selectedVehicule.createdAt).date}</p>
                    <p><strong>Modifié le:</strong> {formatDate(selectedVehicule.updatedAt || selectedVehicule.createdAt).date}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => setEditingVehicule(selectedVehicule)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg mb-3"
                  >
                    ✏️ Modifier ce véhicule
                  </Button>
                  <Button
                    onClick={() => deleteVehicule(selectedVehicule.id)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                  >
                    🗑️ Supprimer ce véhicule
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">👆</div>
                <p className="text-gray-500">Sélectionnez un véhicule pour voir les détails</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}