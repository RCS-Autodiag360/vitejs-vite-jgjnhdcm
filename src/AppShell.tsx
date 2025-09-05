import React, { useState } from "react";
import HistoriquePage from "./pages/HistoriquePage";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";
import PDFExportBar from "./components/PDFExportBar";

import ClientForm, { Client } from "./components/ClientForm";
import SettingsComp from "./components/Settings";
import { Auth } from "./lib/auth";
import { Store } from "./lib/store";
import { totpNow } from "./lib/totp";
import VehiculeForm, { Vehicule } from "./components/VehiculeForm";
import DiagnosticForm, { Diagnostic } from "./components/DiagnosticForm";
import StepProgress from "./components/StepProgress";
import ReportPreview from "./components/ReportPreview";
import PDFEditor from "./components/PDFEditor";
import { useDraft } from "./hooks/useDraft";
/* ============== LOGIN PAGE ============== */
function LoginPage({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await Auth.ensureAdminPassword();
      const res = await Auth.login(email, password);
      if (res.ok && res.user){
        localStorage.setItem("auth_token", "demo-token");
        localStorage.setItem("auth_user", res.user.email);
        onSuccess();
      } else {
        setError(res.reason || "Identifiants invalides");
      }
    } catch (err) {
      setError("Erreur de connexion");
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          backgroundImage: "url(/fondlog.jpeg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.7)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          background: "linear-gradient(135deg, rgba(30,58,138,0.8) 0%, rgba(79,70,229,0.6) 100%)",
        }}
      />

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            marginBottom: "2rem",
            textAlign: "center",
            color: "#fff",
          }}
        >
          <h1 style={{
            fontSize: "3.5rem",
            fontWeight: 900,
            marginBottom: "0.5rem",
            textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
            background: "linear-gradient(45deg, #fff, #e0e7ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            AutoDiag360
          </h1>
          <p style={{
            fontSize: "1.2rem",
            opacity: 0.9,
            fontWeight: 300,
          }}>
            Diagnostic automobile professionnel
          </p>
        </div>

        <form
          onSubmit={submit}
          style={{
            width: "100%",
            maxWidth: "420px",
            background: "rgba(255,255,255,0.95)",
            borderRadius: "24px",
            padding: "2rem",
            boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          {error && (
            <p
              style={{
                margin: "0 0 .75rem",
                fontSize: ".9rem",
                color: "#ef4444",
                textAlign: "center",
                background: "#fef2f2",
                padding: "0.75rem",
                borderRadius: "12px",
                border: "1px solid #fecaca",
              }}
            >
              {error}
            </p>
          )}
          <input
            type="text"
            placeholder="Email"
            style={{
              marginBottom: "1rem",
              width: "100%",
              borderRadius: "12px",
              border: "2px solid #e5e7eb",
              padding: "1rem",
              fontSize: "1rem",
              transition: "all 0.2s ease",
              outline: "none",
            }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
            onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
          />
          <input
            type="password"
            placeholder="Mot de passe"
            style={{
              marginBottom: "1.5rem",
              width: "100%",
              borderRadius: "12px",
              border: "2px solid #e5e7eb",
              padding: "1rem",
              fontSize: "1rem",
              transition: "all 0.2s ease",
              outline: "none",
            }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
            onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
          />
          <button
            type="submit"
            style={{
              width: "100%",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              color: "#fff",
              padding: "1rem",
              border: 0,
              cursor: "pointer",
              fontSize: "1.1rem",
              fontWeight: 600,
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.4)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(59, 130, 246, 0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.4)";
            }}
          >
            Se connecter
          </button>
        </form>
      </div>
    </main>
  );
}

/* ============== DASHBOARD ============== */
function Dashboard() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ padding: "2rem" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          backgroundImage: "url(/fondapp.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.8)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.8) 100%)",
        }}
      />

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          background: "rgba(255,255,255,0.9)",
          padding: "1.5rem",
          borderRadius: "20px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#1f2937", marginBottom: "0.5rem" }}>
            Bienvenue 👋
          </h2>
          <p style={{ color: "#6b7280", fontSize: "1rem" }}>
            Tableau de bord AutoDiag360
          </p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={() => navigate("/parametres")}
            style={{
              borderRadius: "16px",
              background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
              color: "#fff",
              padding: "0.75rem 1.5rem",
              border: 0,
              cursor: "pointer",
              fontWeight: 600,
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            ⚙️ Paramètres
          </button>
          <button
            onClick={handleLogout}
            style={{
              borderRadius: "16px",
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "#fff",
              padding: "0.75rem 1.5rem",
              border: 0,
              cursor: "pointer",
              fontWeight: 600,
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            Se déconnecter
          </button>
        </div>
      </div>

      {/* Tuiles */}
      <div className="dashboard-grid">
        <Tile title="👤 Clients" to="/clients" />
        <Tile title="🚗 Véhicules" to="/vehicules" />
        <Tile title="🧪 Diagnostic" to="/diagnostic" />
        <Tile title="📄 Rapport" to="/rapport" />
        <Tile title="📚 Historique" to="/historique" />
      </div>
    </div>
  );
}

function Tile({ title, to }: { title: string; to: string }) {
  return (
    <Link
      to={to}
      style={{
        display: "block",
        textAlign: "center",
        fontWeight: 800,
        fontSize: "1.25rem",
        padding: "3.5rem 2rem",
        borderRadius: "24px",
        background: "rgba(255,255,255,0.95)",
        boxShadow: "0 15px 35px rgba(0,0,0,0.1)",
        transition: "all 0.3s ease",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.2)",
        color: "#1f2937",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
        e.currentTarget.style.boxShadow = "0 25px 50px rgba(0,0,0,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0) scale(1)";
        e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,0,0,0.1)";
      }}
    >
      {title}
    </Link>
  );
}

/* ============== WRAPPER PAGE ============== */
function PageWrapper({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const navigate = useNavigate();
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ padding: "1.5rem" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          backgroundImage: "url(/fondapp.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.8)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.8) 100%)",
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          background: "rgba(255,255,255,0.9)",
          padding: "1rem 1.5rem",
          borderRadius: "16px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            borderRadius: "12px",
            background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
            color: "#fff",
            padding: "0.75rem 1.25rem",
            border: 0,
            cursor: "pointer",
            fontWeight: 600,
            transition: "all 0.2s ease",
            boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
        >
          ← Retour
        </button>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1f2937" }}>{title}</h2>
      </div>

      <div style={{ maxWidth: "880px", margin: "0 auto" }}>
        <StepProgress />
        {children}
      </div>
    </div>
  );
}

/* ============== PAGES ============== */
function ClientsPage() {
  const { state: client, setState: setClient } = useDraft<Partial<Client>>("draft_client", {});
  const navigate = useNavigate();
  return (
    <PageWrapper title="Identification Client">
      <ClientForm
        data={client as any}
        onChange={setClient}
        onSubmitSuccess={() => navigate("/vehicules")}
      />
    </PageWrapper>
  );
}

function VehiculesPage() {
  const { state: vehicule, setState: setVehicule } = useDraft<Partial<Vehicule>>("draft_vehicule", {});
  const navigate = useNavigate();
  return (
    <PageWrapper title="Identification Véhicule">
      <VehiculeForm
        data={vehicule as any}
        onChange={setVehicule}
        onSubmitSuccess={() => navigate("/diagnostic")}
      />
    </PageWrapper>
  );
}

function DiagnosticPage() {
  const [diagnostic, setDiagnostic] = useState<Partial<Diagnostic>>({});
  const navigate = useNavigate();
  return (
    <PageWrapper title="Diagnostic">
      <DiagnosticForm
        data={diagnostic as any}
        onChange={setDiagnostic}
        onSubmitSuccess={() => navigate("/rapport")}
      />
    </PageWrapper>
  );
}

function ReportPage() {
  const client = (() => { try { return JSON.parse(localStorage.getItem("draft_client") || "{}"); } catch { return {}; } })();
  const vehicule = (() => { try { return JSON.parse(localStorage.getItem("draft_vehicule") || "{}"); } catch { return {}; } })();
  const diagnostic = (() => { try { return JSON.parse(localStorage.getItem("draft_diagnostic") || "{}"); } catch { return {}; } })();
  return (
    <PageWrapper title="Rapport">
      <PDFEditor client={client} vehicule={vehicule} diagnostic={diagnostic} />
    </PageWrapper>
  );
}


function HistoriqueView() {
  return (
    <PageWrapper title="Historique">
      <HistoriquePage />
    </PageWrapper>
  );
}

function HistoriqueViewWrapper() {
  return <HistoriquePage />;
}

function SettingsPage() {
  return (
    <PageWrapper title="Paramètres">
      <SettingsComp />
    </PageWrapper>
  );
}

/* ============== PROTECTED ROUTE ============== */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("auth_token");
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/* ============== ROUTES ============== */
function AppRoutes() {
  const navigate = useNavigate();
  return (
    <Routes>
      <Route path="/login" element={<LoginPage onSuccess={() => navigate("/")} />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
      <Route path="/vehicules" element={<ProtectedRoute><VehiculesPage /></ProtectedRoute>} />
      <Route path="/diagnostic" element={<ProtectedRoute><DiagnosticPage /></ProtectedRoute>} />
      <Route path="/rapport" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
      <Route path="/historique" element={<ProtectedRoute><HistoriqueViewWrapper /></ProtectedRoute>} />
      <Route path="/parametres" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
    </Routes>
  );
}

/* ============== EXPORT ============== */
export default function AppShell() {
  return (
    <Router>
      <AppRoutes />
    <PDFExportBar />
        </Router>
  );
}
