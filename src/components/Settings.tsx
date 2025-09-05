import React, { useMemo, useState } from "react";
import { Store, type Settings, type User } from "../lib/store";
import { Auth } from "../lib/auth";

function useCurrentUser(): User | null {
  try {
    const email = localStorage.getItem("auth_user");
    if (!email) return null;
    const u = Store.users().find(u => u.email === email) || null;
    return u || null;
  } catch { return null; }
}

export default function Settings() {
  const [form, setForm] = useState<Settings>(() => ({ ...Store.settings() }));
  const current = useCurrentUser();
  const isAdmin = current?.role === "admin";
  const [saved, setSaved] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const update = <K extends keyof Settings>(k: K, v: Settings[K]) => setForm(f => ({ ...f, [k]: v }));

  function save() {
    Store.saveSettings(form);
    setSaved(new Date().toLocaleTimeString());
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>Paramètres</h2>

      <section style={{ display: "grid", gap: 10 }}>
        <h3 style={{ fontWeight: 700 }}>Garage</h3>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Nom du garage *</span>
          <input value={form.garageName || ""} onChange={e => update("garageName", e.target.value)} style={inp}/>
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Raison sociale (note d'entête)</span>
          <input value={form.headerNote || ""} onChange={e => update("headerNote", e.target.value)} style={inp}/>
        </label>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>SIRET</span>
            <input value={form.siret || ""} onChange={e => update("siret", e.target.value)} style={inp}/>
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Téléphone</span>
            <input value={form.phone || ""} onChange={e => update("phone", e.target.value)} style={inp}/>
          </label>
        </div>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Email</span>
            <input type="email" value={form.email || ""} onChange={e => update("email", e.target.value)} style={inp}/>
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Technicien (diagnostiqueur)</span>
            <input value={form.diagnostician || ""} onChange={e => update("diagnostician", e.target.value)} style={inp}/>
          </label>
        </div>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Adresse</span>
          <textarea value={form.address || ""} onChange={e => update("address", e.target.value)} style={{ ...inp, minHeight: 64, resize: "vertical" }}/>
        </label>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={save} style={btn}>Enregistrer</button>
          {saved && <div style={{ alignSelf: "center", fontSize: 12, color: "#065f46" }}>✅ {saved}</div>}
        </div>
      </section>

      {isAdmin && <AdminUsers onMessage={setMsg} />}
      {msg && <div style={{ color: "#065f46", fontSize: 12 }}>{msg}</div>}
    </div>
  );
}

function AdminUsers({ onMessage }: { onMessage?: (m: string)=>void }) {
  const [users, setUsers] = useState<User[]>(() => Store.users());
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin"|"user">("user");

  const refresh = () => setUsers(Store.users());

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const u = Auth.addUser(email.trim(), role);
    await Auth.setPassword(u.id, "changeme123");
    onMessage?.(`Compte ${email} créé (mot de passe initial: changeme123)`);
    setEmail(""); setRole("user"); refresh();
  }

  async function resetPassword(u: User) {
    if (u.email === "admin") { onMessage?.("Impossible de réinitialiser l'admin ici"); return; }
    await Auth.setPassword(u.id, "changeme123");
    onMessage?.(`Mot de passe réinitialisé pour ${u.email}`);
    refresh();
  }

  function toggleEnabled(u: User) {
    if (u.email === "admin") { onMessage?.("Impossible de désactiver l'admin"); return; }
    Auth.toggleUserEnabled(u.id, !u.enabled); refresh();
  }


  function removeUser(u: User) {
    if (u.email === "admin") { onMessage?.("Impossible de supprimer l'admin"); return; }
    if (!confirm(`Supprimer le compte ${u.email} ?`)) return;
    const list = Store.users().filter(x => x.id !== u.id);
    Store.saveUsers(list);
    onMessage?.(`Compte ${u.email} supprimé`);
    refresh();
  }

  return (
    <section style={{ display: "grid", gap: 10 }}>
      <h3 style={{ fontWeight: 700 }}>Gestion des comptes</h3>
      <form onSubmit={createUser} style={{ display: "grid", gridTemplateColumns: "1fr 160px 120px", gap: 8, alignItems: "center", maxWidth: 680 }}>
        <input placeholder="email/identifiant" value={email} onChange={e=>setEmail(e.target.value)} style={inp}/>
        <select value={role} onChange={e=>setRole(e.target.value as any)} style={inp}>
          <option value="user">Utilisateur</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" style={btn}>Créer</button>
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={th}>Utilisateur</th>
            <th style={th}>Rôle</th>
            <th style={th}>Statut</th>
            <th style={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td style={td}>{u.email}</td>
              <td style={td}>{u.role}</td>
              <td style={td}>{u.enabled? "actif":"désactivé"}</td>
              <td style={{...td, display: "flex", gap: 8, flexWrap: "wrap"}}>
                <button style={btnGhost} onClick={()=>resetPassword(u)}>Réinitialiser MDP</button>
                <button style={btnGhost} onClick={()=>toggleEnabled(u)}>{u.enabled? "Désactiver":"Activer"}</button>
              <button style={{...btnGhost, borderColor: "#ef4444", color: "#b91c1c"}} onClick={()=>removeUser(u)}>Supprimer</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const inp: React.CSSProperties = { padding: ".55rem .75rem", borderRadius: 8, border: "1px solid #e5e7eb" };
const btn: React.CSSProperties = { padding: ".6rem .9rem", borderRadius: 10, border: 0, background: "#2563eb", color: "#fff", cursor: "pointer" };
const btnGhost: React.CSSProperties = { ...btn, background: "#fff", color: "#111", border: "1px solid #d1d5db" };
const th: React.CSSProperties = { textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: 8 };
const td: React.CSSProperties = { padding: 8, borderBottom: "1px solid #f3f4f6" };
