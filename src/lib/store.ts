export type Role = "admin" | "user";
export type User = {
  id: string;
  email: string;
  role: Role;
  enabled: boolean;
  passHash: string;      // sha-256 hex
  twoFAEnabled?: boolean;
  twoFASecret?: string;  // base32
  createdAt: string;
};

export type Settings = {
  garageName: string;
  siret?: string;
  headerNote?: string;
  address?: string;
  email?: string;
  phone?: string;
  diagnostician?: string;
  twoFARequiredForNewUsers?: boolean;
  vehicule: any;
  diagnostic: any;
  score20: number; // legacy
  scoreMax?: number; // default 40
  pdfConfig?: any;
};

export type ReportItem = {
  id: string;
  createdAt: string;
  client: any;
  vehicule: any;
  diagnostic: any;
  score20: number; // legacy
  scoreMax?: number; // default 40
  pdfConfig?: any;
  summary?: {
    clientName: string;
    vehicleInfo: string;
    immatriculation: string;
    totalIssues: number;
    globalScore: number;
  };
};

export type ClientItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  nom: string;
  prenom: string;
  societe?: string;
  adresse: string;
  codePostal: string;
  email: string;
  telephone: string;
  archived?: boolean;
};

export type VehiculeItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  clientId?: string;
  marque: string;
  modele: string;
  motorisation: string;
  immatriculation: string;
  vin: string;
  miseEnCirculation: string;
  archived?: boolean;
};

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function write(key: string, v: any) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

export const Store = {
  settings(): Settings {
    return read<Settings>("settings", { garageName: "Mon Garage", twoFARequiredForNewUsers: true });
  },
  saveSettings(s: Settings) { write("settings", s); },

  users(): User[] {
    const u = read<User[]>("users", []);
    if (!u.length) {
      // Seed owner admin
      const owner: User = {
        id: "u_" + Math.random().toString(36).slice(2),
        email: "admin",
        role: "admin",
        enabled: true,
        passHash: "demo", // will be replaced on first login set
        createdAt: new Date().toISOString(),
      };
      const list = [owner];
      write("users", list);
      return list;
    }
    return u;
  },
  saveUsers(u: User[]) { write("users", u); },

  reports(): ReportItem[] { return read<ReportItem[]>("reports", []); },
  saveReports(r: ReportItem[]) { write("reports", r); },

  clients(): ClientItem[] { return read<ClientItem[]>("clients", []); },
  saveClients(c: ClientItem[]) { write("clients", c); },

  vehicules(): VehiculeItem[] { return read<VehiculeItem[]>("vehicules", []); },
  saveVehicules(v: VehiculeItem[]) { write("vehicules", v); },
};
