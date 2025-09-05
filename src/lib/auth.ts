import { Store, User } from "./store";

async function sha256Hex(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

export const Auth = {
  async ensureAdminPassword() {
    const users = Store.users();
    const admin = users.find(u=>u.email==="admin");
    if (admin && admin.passHash === "demo") {
      admin.passHash = await sha256Hex("demo1234");
      Store.saveUsers(users);
    }
  },

  async login(email: string, password: string): Promise<{ ok: boolean; user?: User; reason?: string; needs2FA?: boolean; }> {
    const users = Store.users();
    const u = users.find(x=>x.email===email && x.enabled);
    if (!u) return { ok: false, reason: "Utilisateur introuvable ou désactivé" };
    const passHash = await sha256Hex(password);
    if (passHash !== u.passHash) return { ok: false, reason: "Mot de passe incorrect" };
    if (u.twoFAEnabled && u.twoFASecret) {
      return { ok: true, user: u, needs2FA: true };
    }
    return { ok: true, user: u };
  },

  async setPassword(userId: string, password: string) {
    const users = Store.users();
    const u = users.find(x=>x.id===userId);
    if (!u) return;
    const hash = await sha256Hex(password);
    u.passHash = hash;
    Store.saveUsers(users);
  },

  addUser(email: string, role: "admin"|"user"): User {
    const users = Store.users();
    const u: User = {
      id: "u_" + Math.random().toString(36).slice(2),
      email, role,
      enabled: true,
      passHash: "",
      createdAt: new Date().toISOString(),
    };
    users.push(u);
    Store.saveUsers(users);
    return u;
  },

  toggleUserEnabled(id: string, enabled: boolean) {
    const users = Store.users();
    const u = users.find(x=>x.id===id);
    if (u){ u.enabled = enabled; Store.saveUsers(users); }
  },

  setTwoFA(id: string, enabled: boolean, secret?: string) {
    const users = Store.users();
    const u = users.find(x=>x.id===id);
    if (u){ u.twoFAEnabled = enabled; if (secret) u.twoFASecret = secret; Store.saveUsers(users); }
  }
};
