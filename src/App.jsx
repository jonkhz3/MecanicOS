import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import { Wrench, Plus, Pencil, Trash2, LogOut, Building2, MapPin, Users, X, Loader2, Car, UserCog, ToggleLeft, ToggleRight, Menu, ClipboardCheck, Search, Share2, Printer, ArrowLeft, Check, Fuel, UserPlus, ClipboardList, PackagePlus, DollarSign, ChevronRight, Save, LogOut as ExitIcon, AlertTriangle, Receipt, Settings, Eye, EyeOff, ShieldAlert, ChevronDown, ChevronUp, Crown, Lock, Wallet, CircleDollarSign } from "lucide-react";

// =========================================================
// CONFIG — viene de variables de entorno (.env local, o del
// dashboard de Vercel/Netlify en producción). Nunca hardcodees
// esto directo en el código.
// =========================================================
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const MISSING_CONFIG = !SUPABASE_URL || !SUPABASE_ANON_KEY;

// Cliente oficial — solo se usa para autenticación (login/registro/Google
// y persistencia segura de sesión). Las operaciones de datos siguen usando
// el wrapper liviano de abajo, que ya está probado en toda la app.
const authClient = MISSING_CONFIG ? null : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================================================
// Cliente Supabase minimalista (fetch puro para datos + RPC;
// auth delegado a la librería oficial de arriba)
// =========================================================
function makeClient(url, anonKey) {
  const authHeaders = (token) => ({
    apikey: anonKey,
    Authorization: `Bearer ${token || anonKey}`,
    "Content-Type": "application/json",
  });

  async function parse(res) {
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const msg = data?.error_description || data?.msg || data?.message || res.statusText;
      throw new Error(msg);
    }
    return data;
  }

  return {
    auth: {
      async signUp(email, password) {
        const { data, error } = await authClient.auth.signUp({ email, password });
        if (error) throw new Error(error.message);
        return { access_token: data.session?.access_token || null, user: data.user };
      },
      async signIn(email, password) {
        const { data, error } = await authClient.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
        return { access_token: data.session.access_token, user: data.user };
      },
      async signInWithGoogle() {
        const { error } = await authClient.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: window.location.origin },
        });
        if (error) throw new Error(error.message);
      },
      async signOut() {
        await authClient.auth.signOut();
      },
      async getSession() {
        const { data } = await authClient.auth.getSession();
        return data.session;
      },
      onAuthStateChange(callback) {
        return authClient.auth.onAuthStateChange(callback);
      },
    },
    from(table) {
      return {
        async select(token, query = "*", filters = "") {
          const res = await fetch(`${url}/rest/v1/${table}?select=${query}${filters}`, {
            headers: authHeaders(token),
          });
          return parse(res);
        },
        async insert(token, row) {
          const res = await fetch(`${url}/rest/v1/${table}`, {
            method: "POST",
            headers: { ...authHeaders(token), Prefer: "return=representation" },
            body: JSON.stringify(row),
          });
          return parse(res);
        },
        async update(token, id, row) {
          const res = await fetch(`${url}/rest/v1/${table}?id=eq.${id}`, {
            method: "PATCH",
            headers: { ...authHeaders(token), Prefer: "return=representation" },
            body: JSON.stringify(row),
          });
          return parse(res);
        },
        async remove(token, id) {
          const res = await fetch(`${url}/rest/v1/${table}?id=eq.${id}`, {
            method: "DELETE",
            headers: authHeaders(token),
          });
          if (!res.ok) throw new Error("No se pudo eliminar");
        },
      };
    },
    async rpc(token, fnName, args = {}) {
      const res = await fetch(`${url}/rest/v1/rpc/${fnName}`, {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify(args),
      });
      return parse(res);
    },
  };
}

const sb = makeClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================================================
// Fuentes — placa industrial (Oswald) + cuerpo (Inter) + mono (JetBrains Mono)
// =========================================================
function useIndustrialFonts() {
  useEffect(() => {
    const id = "mecanicos-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap";
    document.head.appendChild(link);
  }, []);
}

function useIsMobile(breakpoint = 820) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    setIsMobile(mq.matches);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isMobile;
}

const T = {
  bg: "#0B0D10",
  panel: "#15181D",
  panelAlt: "#1B1F26",
  border: "#262B33",
  accent: "#F5A524", // ámbar taller
  accent2: "#4C8BF5", // azul acero
  text: "#E8E9EB",
  muted: "#8A8F98",
  danger: "#F85149",
  success: "#3FB950",
};

const display = { fontFamily: "'Oswald', sans-serif" };
const mono = { fontFamily: "'JetBrains Mono', monospace" };

// =========================================================
// Componentes UI base
// =========================================================
function Plate({ children, style }) {
  // "placa metálica" — encabezado con franja de rivets, marca de identidad del producto
  return (
    <div
      style={{
        background: `linear-gradient(180deg, ${T.panelAlt}, ${T.panel})`,
        border: `1px solid ${T.border}`,
        borderTop: `3px solid ${T.accent}`,
        borderRadius: 6,
        position: "relative",
        ...style,
      }}
    >
      <div style={{ position: "absolute", top: 6, left: 8, width: 4, height: 4, borderRadius: "50%", background: T.border }} />
      <div style={{ position: "absolute", top: 6, right: 8, width: 4, height: 4, borderRadius: "50%", background: T.border }} />
      {children}
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>
        {label}
      </span>
      <input
        {...props}
        style={{
          width: "100%",
          background: T.bg,
          border: `1px solid ${T.border}`,
          borderRadius: 4,
          padding: "10px 12px",
          color: T.text,
          fontSize: 14,
          outline: "none",
          boxSizing: "border-box",
        }}
        onFocus={(e) => (e.target.style.borderColor = T.accent)}
        onBlur={(e) => (e.target.style.borderColor = T.border)}
      />
    </label>
  );
}

function Button({ children, variant = "primary", style, ...props }) {
  const variants = {
    primary: { background: T.accent, color: "#1A1300", border: "none" },
    ghost: { background: "transparent", color: T.text, border: `1px solid ${T.border}` },
    danger: { background: "transparent", color: T.danger, border: `1px solid ${T.danger}` },
  };
  return (
    <button
      {...props}
      style={{
        fontFamily: "'Oswald', sans-serif",
        letterSpacing: "0.03em",
        fontWeight: 600,
        fontSize: 13,
        textTransform: "uppercase",
        padding: "10px 18px",
        borderRadius: 4,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...variants[variant],
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function ErrorBanner({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ background: "rgba(248,81,73,0.1)", border: `1px solid ${T.danger}`, color: T.danger, padding: "10px 14px", borderRadius: 4, fontSize: 13, marginBottom: 14 }}>
      {msg}
    </div>
  );
}

// =========================================================
// Pantalla: Login / Signup
// =========================================================
// Reconstruye la sesión completa (perfil + empresa + sucursales + suscripción)
// a partir de un token válido. Se usa tanto en login normal como al
// restaurar sesión (recarga de página) o volver de un redirect de Google.
async function fetchFullSession(token, user) {
  const profiles = await sb.from("profiles").select(token, "*", `&id=eq.${user.id}`);
  if (!profiles?.length) return { needsOnboarding: true, token, user };
  const profile = profiles[0];
  const [companies, branches, subs] = await Promise.all([
    sb.from("companies").select(token, "*", `&id=eq.${profile.company_id}`),
    sb.from("branches").select(token, "*", `&company_id=eq.${profile.company_id}&order=name`),
    sb.from("subscriptions").select(token, "*", `&company_id=eq.${profile.company_id}`).catch(() => []),
  ]);
  return { token, user, profile, company: companies[0], branches, subscription: subs?.[0] || null };
}

function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
    companyName: "",
    companyNit: "",
    companyPhone: "",
    fullName: "",
    phone: "",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleLogin() {
    setLoading(true);
    setError("");
    try {
      const auth = await sb.auth.signIn(form.email, form.password);
      const result = await fetchFullSession(auth.access_token, auth.user);
      if (result.needsOnboarding) throw new Error("No se encontró un perfil asociado a este usuario.");
      onAuthed(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    try {
      await sb.auth.signInWithGoogle(); // redirige a Google; la sesión se resuelve al volver
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSignup() {
    setLoading(true);
    setError("");
    try {
      if (!form.email || !form.password || !form.companyName || !form.fullName) {
        throw new Error("Completa email, contraseña, nombre de la empresa y tu nombre.");
      }
      const auth = await sb.auth.signUp(form.email, form.password);
      if (!auth.access_token) {
        setError("Cuenta creada. Si tu proyecto requiere confirmación por correo, confirma el email y luego inicia sesión.");
        setMode("login");
        setLoading(false);
        return;
      }
      const token = auth.access_token;
      const [{ company_id, branch_id }] = await sb.rpc(token, "onboard_company", {
        p_company_name: form.companyName,
        p_company_nit: form.companyNit || null,
        p_company_phone: form.companyPhone || null,
        p_full_name: form.fullName,
        p_user_phone: form.phone || null,
      });
      const [company] = await sb.from("companies").select(token, "*", `&id=eq.${company_id}`);
      const [branch] = await sb.from("branches").select(token, "*", `&id=eq.${branch_id}`);
      const [profile] = await sb.from("profiles").select(token, "*", `&id=eq.${auth.user.id}`);
      const subs = await sb.from("subscriptions").select(token, "*", `&company_id=eq.${company_id}`).catch(() => []);
      onAuthed({ token, user: auth.user, profile, company, branches: [branch], subscription: subs?.[0] || null });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 24 }}>
          <Wrench size={22} color={T.accent} />
          <span style={{ ...display, fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: "0.02em" }}>
            MECANIC<span style={{ color: T.accent }}>OS</span>
          </span>
        </div>

        <Plate style={{ padding: 28 }}>
          <div style={{ display: "flex", gap: 4, marginBottom: 22, background: T.bg, borderRadius: 4, padding: 3 }}>
            {["login", "signup"].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  borderRadius: 3,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  fontFamily: "'Oswald', sans-serif",
                  background: mode === m ? T.accent : "transparent",
                  color: mode === m ? "#1A1300" : T.muted,
                }}
              >
                {m === "login" ? "Iniciar sesión" : "Registrar empresa"}
              </button>
            ))}
          </div>

          <ErrorBanner msg={error} />

          <Field label="Correo" type="email" value={form.email} onChange={set("email")} placeholder="admin@tutaller.com" />
          <Field label="Contraseña" type="password" value={form.password} onChange={set("password")} placeholder="••••••••" />

          {mode === "signup" && (
            <>
              <div style={{ height: 1, background: T.border, margin: "18px 0" }} />
              <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 14 }}>
                Datos de la empresa
              </div>
              <Field label="Nombre del taller" value={form.companyName} onChange={set("companyName")} placeholder="Taller El Motor S.A." />
              <Field label="NIT" value={form.companyNit} onChange={set("companyNit")} placeholder="12345678-9" />
              <Field label="Teléfono del taller" value={form.companyPhone} onChange={set("companyPhone")} placeholder="5555-5555" />
              <div style={{ height: 1, background: T.border, margin: "18px 0" }} />
              <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 14 }}>
                Tu cuenta (administrador)
              </div>
              <Field label="Tu nombre" value={form.fullName} onChange={set("fullName")} placeholder="Jonathan Pérez" />
              <Field label="Tu teléfono" value={form.phone} onChange={set("phone")} placeholder="5555-5555" />
            </>
          )}

          <Button
            variant="primary"
            style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
            disabled={loading}
            onClick={mode === "login" ? handleLogin : handleSignup}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "login" ? "Entrar" : "Crear empresa y cuenta"}
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "18px 0" }}>
            <div style={{ flex: 1, height: 1, background: T.border }} />
            <span style={{ fontSize: 11, color: T.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>o</span>
            <div style={{ flex: 1, height: 1, background: T.border }} />
          </div>

          <button
            onClick={handleGoogleLogin}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              padding: "10px 16px", borderRadius: 4, border: `1px solid ${T.border}`, background: T.bg,
              color: T.text, fontSize: 13, fontWeight: 500, cursor: "pointer",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.5-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 16.3 3 9.7 7.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 45c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.6 36.6 26.9 37.5 24 37.5c-5.2 0-9.6-3.3-11.2-7.9l-6.5 5C9.6 41.7 16.3 45 24 45z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.5l6.6 5.4C41.6 35.6 45 30.2 45 24c0-1.4-.1-2.5-.4-3.5z" />
            </svg>
            Continuar con Google
          </button>
        </Plate>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: T.muted }}>
          Se creará automáticamente tu primera sucursal ("Sucursal Principal").
        </div>
      </div>
    </div>
  );
}

// =========================================================
// Modal genérico
// =========================================================
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
      <Plate style={{ width: "100%", maxWidth: 440, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
          <span style={{ ...display, fontSize: 17, fontWeight: 600, color: T.text }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>
        {children}
      </Plate>
    </div>
  );
}

// =========================================================
// Módulo: Clientes
// =========================================================
function ClientesView({ token, companyId }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | {mode:'new'} | {mode:'edit', row}
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", nit: "", phone: "", email: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await sb.from("customers").select(token, "*", `&company_id=eq.${companyId}&order=name`);
      setCustomers(rows || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  function openNew() {
    setForm({ name: "", nit: "", phone: "", email: "" });
    setModal({ mode: "new" });
  }
  function openEdit(row) {
    setForm({ name: row.name || "", nit: row.nit || "", phone: row.phone || "", email: row.email || "" });
    setModal({ mode: "edit", row });
  }

  async function save() {
    setError("");
    try {
      if (!form.name) throw new Error("El nombre es obligatorio.");
      if (modal.mode === "new") {
        await sb.from("customers").insert(token, { ...form, company_id: companyId });
      } else {
        await sb.from("customers").update(token, modal.row.id, form);
      }
      setModal(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(row) {
    if (!confirm(`¿Eliminar a ${row.name}?`)) return;
    try {
      await sb.from("customers").remove(token, row.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const filtered = customers.filter((c) =>
    [c.name, c.nit, c.phone, c.email].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Clientes</div>
          <div style={{ fontSize: 13, color: T.muted }}>{customers.length} registrados</div>
        </div>
        <Button onClick={openNew}><Plus size={15} /> Nuevo cliente</Button>
      </div>

      <ErrorBanner msg={error} />

      <input
        placeholder="Buscar por nombre, NIT, teléfono o correo…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", background: T.panel, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 14px", color: T.text, fontSize: 14, marginBottom: 16, outline: "none", boxSizing: "border-box" }}
      />

      <Plate style={{ overflow: "hidden" }}><div style={{ overflowX: "auto" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>
            {customers.length === 0 ? "Todavía no hay clientes. Agrega el primero." : "Sin resultados para esa búsqueda."}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Nombre", "NIT", "Teléfono", "Correo", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "12px 16px", color: T.text }}>{c.name}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{c.nit || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{c.phone || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted }}>{c.email || "—"}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
                    <button onClick={() => openEdit(c)} style={{ background: "none", border: "none", color: T.accent2, cursor: "pointer", marginRight: 10 }}>
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(c)} style={{ background: "none", border: "none", color: T.danger, cursor: "pointer" }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div></Plate>

      {modal && (
        <Modal title={modal.mode === "new" ? "Nuevo cliente" : "Editar cliente"} onClose={() => setModal(null)}>
          <ErrorBanner msg={error} />
          <Field label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre completo" />
          <Field label="NIT" value={form.nit} onChange={(e) => setForm({ ...form, nit: e.target.value })} placeholder="CF o NIT" />
          <Field label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="5555-5555" />
          <Field label="Correo" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="cliente@correo.com" />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <Button style={{ flex: 1, justifyContent: "center" }} onClick={save}>Guardar</Button>
            <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setModal(null)}>Cancelar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// =========================================================
// Módulo: Sucursales (solo admin)
// =========================================================
function SucursalesView({ token, companyId, branches, onBranchesChange }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", address: "", phone: "" });
  const [error, setError] = useState("");

  function openNew() {
    setForm({ name: "", address: "", phone: "" });
    setModal({ mode: "new" });
  }
  function openEdit(row) {
    setForm({ name: row.name || "", address: row.address || "", phone: row.phone || "" });
    setModal({ mode: "edit", row });
  }

  async function save() {
    setError("");
    try {
      if (!form.name) throw new Error("El nombre de la sucursal es obligatorio.");
      if (modal.mode === "new") {
        await sb.from("branches").insert(token, { ...form, company_id: companyId });
      } else {
        await sb.from("branches").update(token, modal.row.id, form);
      }
      const rows = await sb.from("branches").select(token, "*", `&company_id=eq.${companyId}&order=name`);
      onBranchesChange(rows);
      setModal(null);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Sucursales</div>
          <div style={{ fontSize: 13, color: T.muted }}>{branches.length} sucursal(es)</div>
        </div>
        <Button onClick={openNew}><Plus size={15} /> Nueva sucursal</Button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 14 }}>
        {branches.map((b) => (
          <Plate key={b.id} style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <MapPin size={15} color={T.accent} />
              <span style={{ ...display, fontSize: 16, fontWeight: 600, color: T.text }}>{b.name}</span>
            </div>
            <div style={{ fontSize: 13, color: T.muted, marginBottom: 4 }}>{b.address || "Sin dirección"}</div>
            <div style={{ fontSize: 13, color: T.muted, ...mono, marginBottom: 14 }}>{b.phone || "Sin teléfono"}</div>
            <Button variant="ghost" onClick={() => openEdit(b)}><Pencil size={13} /> Editar</Button>
          </Plate>
        ))}
      </div>

      {modal && (
        <Modal title={modal.mode === "new" ? "Nueva sucursal" : "Editar sucursal"} onClose={() => setModal(null)}>
          <ErrorBanner msg={error} />
          <Field label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Sucursal Zona 10" />
          <Field label="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Dirección completa" />
          <Field label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="5555-5555" />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <Button style={{ flex: 1, justifyContent: "center" }} onClick={save}>Guardar</Button>
            <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setModal(null)}>Cancelar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// =========================================================
// Módulo: Mecánicos
// =========================================================
function MecanicosView({ token, companyId, branchId }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ full_name: "", dpi: "", phone: "", address: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await sb.from("mechanics").select(token, "*", `&company_id=eq.${companyId}&order=full_name`);
      setRows(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  function openNew() {
    setForm({ full_name: "", dpi: "", phone: "", address: "" });
    setModal({ mode: "new" });
  }
  function openEdit(row) {
    setForm({ full_name: row.full_name || "", dpi: row.dpi || "", phone: row.phone || "", address: row.address || "" });
    setModal({ mode: "edit", row });
  }

  async function save() {
    setError("");
    try {
      if (!form.full_name) throw new Error("El nombre es obligatorio.");
      if (modal.mode === "new") {
        await sb.from("mechanics").insert(token, { ...form, company_id: companyId, branch_id: branchId, active: true });
      } else {
        await sb.from("mechanics").update(token, modal.row.id, form);
      }
      setModal(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function toggleActive(row) {
    try {
      await sb.from("mechanics").update(token, row.id, { active: !row.active });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(row) {
    if (!confirm(`¿Eliminar a ${row.full_name}?`)) return;
    try {
      await sb.from("mechanics").remove(token, row.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Mecánicos</div>
          <div style={{ fontSize: 13, color: T.muted }}>{rows.length} registrados</div>
        </div>
        <Button onClick={openNew}><Plus size={15} /> Nuevo mecánico</Button>
      </div>

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}><div style={{ overflowX: "auto" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Todavía no hay mecánicos registrados.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Nombre", "DPI", "Teléfono", "Dirección", "Activo", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} style={{ borderBottom: `1px solid ${T.border}`, opacity: m.active ? 1 : 0.5 }}>
                  <td style={{ padding: "12px 16px", color: T.text }}>{m.full_name}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{m.dpi || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{m.phone || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted }}>{m.address || "—"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <button onClick={() => toggleActive(m)} style={{ background: "none", border: "none", cursor: "pointer", color: m.active ? T.success : T.muted, display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
                      {m.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      {m.active ? "Activo" : "Inactivo"}
                    </button>
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
                    <button onClick={() => openEdit(m)} style={{ background: "none", border: "none", color: T.accent2, cursor: "pointer", marginRight: 10 }}>
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(m)} style={{ background: "none", border: "none", color: T.danger, cursor: "pointer" }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div></Plate>

      {modal && (
        <Modal title={modal.mode === "new" ? "Nuevo mecánico" : "Editar mecánico"} onClose={() => setModal(null)}>
          <ErrorBanner msg={error} />
          <Field label="Nombre completo" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Nombre del mecánico" />
          <Field label="DPI" value={form.dpi} onChange={(e) => setForm({ ...form, dpi: e.target.value })} placeholder="0000 00000 0000" />
          <Field label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="5555-5555" />
          <Field label="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Dirección" />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <Button style={{ flex: 1, justifyContent: "center" }} onClick={save}>Guardar</Button>
            <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setModal(null)}>Cancelar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// =========================================================
// Módulo: Vehículos
// =========================================================
function VehiculosView({ token, companyId }) {
  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const emptyForm = { customer_id: "", plate: "", brand: "", model: "", year: "", color: "", mileage: "" };
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [veh, cust] = await Promise.all([
        sb.from("vehicles").select(token, "*", `&company_id=eq.${companyId}&order=plate`),
        sb.from("customers").select(token, "id,name", `&company_id=eq.${companyId}&order=name`),
      ]);
      setRows(veh || []);
      setCustomers(cust || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  function openNew() {
    setForm({ ...emptyForm, customer_id: customers[0]?.id || "" });
    setModal({ mode: "new" });
  }
  function openEdit(row) {
    setForm({
      customer_id: row.customer_id || "",
      plate: row.plate || "",
      brand: row.brand || "",
      model: row.model || "",
      year: row.year || "",
      color: row.color || "",
      mileage: row.mileage || "",
    });
    setModal({ mode: "edit", row });
  }

  async function save() {
    setError("");
    try {
      if (!form.plate) throw new Error("La placa es obligatoria.");
      if (!form.customer_id) throw new Error("Selecciona el cliente propietario.");
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : null,
        mileage: form.mileage ? Number(form.mileage) : null,
      };
      if (modal.mode === "new") {
        await sb.from("vehicles").insert(token, { ...payload, company_id: companyId });
      } else {
        await sb.from("vehicles").update(token, modal.row.id, payload);
      }
      setModal(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(row) {
    if (!confirm(`¿Eliminar el vehículo con placa ${row.plate}?`)) return;
    try {
      await sb.from("vehicles").remove(token, row.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const customerName = (id) => customers.find((c) => c.id === id)?.name || "—";

  const filtered = rows.filter((v) =>
    [v.plate, v.brand, v.model, customerName(v.customer_id)].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Vehículos</div>
          <div style={{ fontSize: 13, color: T.muted }}>{rows.length} registrados</div>
        </div>
        <Button onClick={openNew} disabled={customers.length === 0}><Plus size={15} /> Nuevo vehículo</Button>
      </div>

      {customers.length === 0 && (
        <div style={{ background: "rgba(76,139,245,0.1)", border: `1px solid ${T.accent2}`, color: T.accent2, padding: "10px 14px", borderRadius: 4, fontSize: 13, marginBottom: 16 }}>
          Registra al menos un cliente antes de poder agregar vehículos.
        </div>
      )}

      <ErrorBanner msg={error} />

      <input
        placeholder="Buscar por placa, marca, modelo o cliente…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", background: T.panel, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 14px", color: T.text, fontSize: 14, marginBottom: 16, outline: "none", boxSizing: "border-box" }}
      />

      <Plate style={{ overflow: "hidden" }}><div style={{ overflowX: "auto" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>
            {rows.length === 0 ? "Todavía no hay vehículos registrados." : "Sin resultados para esa búsqueda."}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Placa", "Marca / Modelo", "Año", "Color", "Kilometraje", "Propietario", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "12px 16px", color: T.text, ...mono, fontWeight: 600 }}>{v.plate}</td>
                  <td style={{ padding: "12px 16px", color: T.text }}>{[v.brand, v.model].filter(Boolean).join(" ") || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{v.year || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted }}>{v.color || "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{v.mileage ? `${v.mileage} km` : "—"}</td>
                  <td style={{ padding: "12px 16px", color: T.muted }}>{customerName(v.customer_id)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
                    <button onClick={() => openEdit(v)} style={{ background: "none", border: "none", color: T.accent2, cursor: "pointer", marginRight: 10 }}>
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(v)} style={{ background: "none", border: "none", color: T.danger, cursor: "pointer" }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div></Plate>

      {modal && (
        <Modal title={modal.mode === "new" ? "Nuevo vehículo" : "Editar vehículo"} onClose={() => setModal(null)}>
          <ErrorBanner msg={error} />
          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>
              Propietario
            </span>
            <select
              value={form.customer_id}
              onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
              style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box" }}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <Field label="Placa" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })} placeholder="P123ABC" />
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <Field label="Marca" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="BMW" />
            </div>
            <div style={{ flex: 1 }}>
              <Field label="Modelo" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="E46" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <Field label="Año" type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2005" />
            </div>
            <div style={{ flex: 1 }}>
              <Field label="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="Negro" />
            </div>
          </div>
          <Field label="Kilometraje" type="number" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} placeholder="85000" />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <Button style={{ flex: 1, justifyContent: "center" }} onClick={save}>Guardar</Button>
            <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setModal(null)}>Cancelar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// =========================================================
// Checklist de recepción/entrega — protección para cliente y taller
// =========================================================
const CHECKLIST_TEMPLATE = [
  { category: "Exterior", items: ["Llantas en buen estado", "Rines sin daños", "Luces delanteras", "Luces traseras / direccionales", "Espejos laterales", "Parabrisas sin roturas", "Limpiaparabrisas", "Antena"] },
  { category: "Interior", items: ["Radio / estéreo", "Aire acondicionado", "Tapetes", "Cinturones de seguridad", "Objetos de valor visibles"] },
  { category: "Herramientas y documentos", items: ["Llave de cruz", "Gato hidráulico", "Llanta de repuesto", "Triángulos de seguridad", "Extintor", "Tarjeta de circulación"] },
];

function freshChecklist() {
  return CHECKLIST_TEMPLATE.flatMap((g) =>
    g.items.map((label) => ({ category: g.category, label, present: true, note: "" }))
  );
}

const FUEL_LEVELS = ["Vacío", "1/4", "1/2", "3/4", "Lleno"];

// Estados del ciclo de vida de una orden de trabajo, compartidos entre
// Recepción, En Taller y (más adelante) Checkout/Caja.
// Coincide exactamente con el CHECK constraint de work_orders.status en la BD.
// "esperando_piezas" es una pausa, no forma parte de la secuencia principal.
const STATUS_FLOW = ["recibido", "en_diagnostico", "en_reparacion", "terminado", "entregado"];
const STATUS_LABELS = {
  recibido: "Recibido",
  en_diagnostico: "En diagnóstico",
  en_reparacion: "En reparación",
  esperando_piezas: "Esperando piezas",
  terminado: "Listo para entrega",
  entregado: "Entregado",
};
const STATUS_COLORS = {
  recibido: T.accent2,
  en_diagnostico: T.accent,
  en_reparacion: "#B968E8",
  esperando_piezas: T.danger,
  terminado: "#2DD4BF",
  entregado: T.success,
};
const PAYMENT_METHODS = ["Efectivo", "Tarjeta", "Transferencia"];

function cleanPhoneGT(phone) {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("502") ? digits : `502${digits}`;
}

// Escapa cualquier valor antes de inyectarlo en el HTML de las ventanas
// de impresión (document.write) — evita XSS almacenado vía nombre de
// cliente, notas, placa, etc.
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function buildWhatsAppText({ kind, company, customer, vehicle, order }) {
  const exceptions = (order.reception_checklist?.items || []).filter((i) => !i.present);
  const lines = [
    `*${company.name}*`,
    kind === "reception" ? "📋 *Recepción de vehículo*" : "✅ *Entrega de vehículo*",
    ``,
    `Cliente: ${customer?.name || "—"}`,
    `Vehículo: ${vehicle?.plate || "—"} — ${[vehicle?.brand, vehicle?.model].filter(Boolean).join(" ") || "—"}`,
    `Kilometraje: ${order.reception_checklist?.mileage || "—"} km`,
    `Combustible: ${order.reception_checklist?.fuel_level || "—"}`,
    ``,
  ];
  if (order.diagnostic?.complaint) lines.push(`Motivo de ingreso: ${order.diagnostic.complaint}`, ``);
  if (exceptions.length) {
    lines.push(`⚠️ Observaciones del checklist:`);
    exceptions.forEach((i) => lines.push(`- ${i.label}${i.note ? ` (${i.note})` : ""}`));
    lines.push(``);
  } else {
    lines.push(`Checklist completo sin novedades.`, ``);
  }
  if (order.estimated_delivery) lines.push(`Entrega estimada: ${new Date(order.estimated_delivery).toLocaleDateString("es-GT")}`);
  lines.push(``, `_Este mensaje confirma el estado del vehículo al momento de la recepción, como respaldo para ambas partes._`);
  return lines.join("\n");
}

function sendWhatsApp({ kind, company, customer, vehicle, order }) {
  const text = encodeURIComponent(buildWhatsAppText({ kind, company, customer, vehicle, order }));
  const phone = cleanPhoneGT(customer?.phone);
  const base = phone ? `https://wa.me/${phone}` : `https://wa.me/`;
  window.open(`${base}?text=${text}`, "_blank");
}

function printChecklist({ kind, company, customer, vehicle, order }) {
  const items = order.reception_checklist?.items || [];
  const grouped = CHECKLIST_TEMPLATE.map((g) => ({
    category: g.category,
    rows: items.filter((i) => i.category === g.category),
  }));
  const win = window.open("", "_blank", "width=800,height=900");
  if (!win) return;
  win.document.write(`
    <html>
      <head>
        <title>${kind === "reception" ? "Recepción" : "Entrega"} — ${esc(vehicle?.plate)}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
          h1 { font-size: 18px; margin-bottom: 2px; }
          h2 { font-size: 13px; color: #555; font-weight: normal; margin-top: 0; }
          .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; margin: 18px 0; font-size: 13px; }
          .cat { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #555; margin-top: 16px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          td { padding: 4px 0; }
          .ok { color: #1a7a1a; }
          .bad { color: #b00020; font-weight: bold; }
          .sign { margin-top: 60px; display: flex; gap: 60px; }
          .sign div { border-top: 1px solid #333; padding-top: 6px; width: 220px; text-align: center; font-size: 12px; }
          .notes { margin-top: 16px; font-size: 13px; }
        </style>
      </head>
      <body>
        <h1>${esc(company.name)}</h1>
        <h2>${kind === "reception" ? "Hoja de recepción de vehículo" : "Hoja de entrega de vehículo"} — ${esc(new Date(order.received_at || Date.now()).toLocaleString("es-GT"))}</h2>
        <div class="meta">
          <div><b>Cliente:</b> ${esc(customer?.name) || "—"}</div>
          <div><b>NIT:</b> ${esc(customer?.nit) || "—"}</div>
          <div><b>Teléfono:</b> ${esc(customer?.phone) || "—"}</div>
          <div><b>Vehículo:</b> ${esc(vehicle?.plate) || "—"} — ${esc([vehicle?.brand, vehicle?.model, vehicle?.year].filter(Boolean).join(" "))}</div>
          <div><b>Kilometraje:</b> ${esc(order.reception_checklist?.mileage) || "—"} km</div>
          <div><b>Combustible:</b> ${esc(order.reception_checklist?.fuel_level) || "—"}</div>
        </div>
        ${order.diagnostic?.complaint ? `<div class="notes"><b>Motivo de ingreso:</b> ${esc(order.diagnostic.complaint)}</div>` : ""}
        ${grouped.map((g) => `
          <div class="cat">${esc(g.category)}</div>
          <table>
            ${g.rows.map((r) => `
              <tr>
                <td style="width:60%">${esc(r.label)}</td>
                <td class="${r.present ? "ok" : "bad"}">${r.present ? "✓ OK" : "✗ " + esc(r.note || "Falta / dañado")}</td>
              </tr>
            `).join("")}
          </table>
        `).join("")}
        ${order.reception_checklist?.notes ? `<div class="notes"><b>Notas generales:</b> ${esc(order.reception_checklist.notes)}</div>` : ""}
        <div class="sign">
          <div>Firma del cliente</div>
          <div>Firma del taller</div>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `);
  win.document.close();
}

// =========================================================
// Módulo: Recepción de vehículo
// =========================================================
function RecepcionView({ token, companyId, branchId }) {
  const [mode, setMode] = useState("list"); // list | new | detail
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [company, setCompany] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ord, veh, cust, mech, comp] = await Promise.all([
        sb.from("work_orders").select(token, "*", `&company_id=eq.${companyId}&order=received_at.desc`),
        sb.from("vehicles").select(token, "*", `&company_id=eq.${companyId}&order=plate`),
        sb.from("customers").select(token, "*", `&company_id=eq.${companyId}&order=name`),
        sb.from("mechanics").select(token, "*", `&company_id=eq.${companyId}&active=eq.true&order=full_name`),
        sb.from("companies").select(token, "*", `&id=eq.${companyId}`),
      ]);
      setOrders(ord || []);
      setVehicles(veh || []);
      setCustomers(cust || []);
      setMechanics(mech || []);
      setCompany(comp?.[0] || null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  const vehicleById = (id) => vehicles.find((v) => v.id === id);
  const customerById = (id) => customers.find((c) => c.id === id);
  const mechanicById = (id) => mechanics.find((m) => m.id === id);

  function openDetail(order) {
    setSelectedOrder(order);
    setMode("detail");
  }

  async function handleCreated(newOrder) {
    await load();
    setSelectedOrder(newOrder);
    setMode("detail");
  }

  const statusLabel = STATUS_LABELS;
  const statusColor = STATUS_COLORS;

  if (mode === "new") {
    return (
      <NuevaRecepcion
        token={token}
        companyId={companyId}
        branchId={branchId}
        vehicles={vehicles}
        customers={customers}
        mechanics={mechanics}
        onCancel={() => setMode("list")}
        onCreated={handleCreated}
        reloadCatalogs={load}
      />
    );
  }

  if (mode === "detail" && selectedOrder && company) {
    const vehicle = vehicleById(selectedOrder.vehicle_id);
    const customer = customerById(selectedOrder.customer_id);
    const mechanic = mechanicById(selectedOrder.mechanic_id);
    return (
      <div>
        <button onClick={() => setMode("list")} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Volver a recepciones
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>{vehicle?.plate || "Vehículo"}</div>
            <div style={{ fontSize: 13, color: T.muted }}>{customer?.name} · {[vehicle?.brand, vehicle?.model].filter(Boolean).join(" ")}</div>
          </div>
          <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: statusColor[selectedOrder.status] || T.muted, border: `1px solid ${statusColor[selectedOrder.status] || T.border}` }}>
            {statusLabel[selectedOrder.status] || selectedOrder.status}
          </span>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          <Button onClick={() => sendWhatsApp({ kind: "reception", company, customer, vehicle, order: selectedOrder })}>
            <Share2 size={14} /> Enviar por WhatsApp
          </Button>
          <Button variant="ghost" onClick={() => printChecklist({ kind: "reception", company, customer, vehicle, order: selectedOrder })}>
            <Printer size={14} /> Imprimir / PDF
          </Button>
        </div>

        <Plate style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 14, fontSize: 13 }}>
            <div><span style={{ color: T.muted }}>Mecánico asignado</span><br /><span style={{ color: T.text }}>{mechanic?.full_name || "Sin asignar"}</span></div>
            <div><span style={{ color: T.muted }}>Kilometraje</span><br /><span style={{ color: T.text, ...mono }}>{selectedOrder.reception_checklist?.mileage || "—"} km</span></div>
            <div><span style={{ color: T.muted }}>Combustible</span><br /><span style={{ color: T.text }}>{selectedOrder.reception_checklist?.fuel_level || "—"}</span></div>
            <div><span style={{ color: T.muted }}>Recibido</span><br /><span style={{ color: T.text }}>{new Date(selectedOrder.received_at).toLocaleString("es-GT")}</span></div>
            <div><span style={{ color: T.muted }}>Entrega estimada</span><br /><span style={{ color: T.text }}>{selectedOrder.estimated_delivery ? new Date(selectedOrder.estimated_delivery).toLocaleDateString("es-GT") : "—"}</span></div>
          </div>
          {selectedOrder.diagnostic?.complaint && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${T.border}`, fontSize: 13 }}>
              <span style={{ color: T.muted }}>Motivo de ingreso</span>
              <div style={{ color: T.text, marginTop: 4 }}>{selectedOrder.diagnostic.complaint}</div>
            </div>
          )}
        </Plate>

        <Plate style={{ padding: 20 }}>
          <div style={{ ...display, fontSize: 15, fontWeight: 600, color: T.text, marginBottom: 14 }}>Checklist de recepción</div>
          {CHECKLIST_TEMPLATE.map((g) => (
            <div key={g.category} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, marginBottom: 8 }}>{g.category}</div>
              {(selectedOrder.reception_checklist?.items || []).filter((i) => i.category === g.category).map((i) => (
                <div key={i.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: T.text }}>{i.label}</span>
                  <span style={{ color: i.present ? T.success : T.danger }}>
                    {i.present ? "✓ OK" : `✗ ${i.note || "Falta / dañado"}`}
                  </span>
                </div>
              ))}
            </div>
          ))}
          {selectedOrder.reception_checklist?.notes && (
            <div style={{ marginTop: 10, fontSize: 13 }}>
              <span style={{ color: T.muted }}>Notas generales:</span> <span style={{ color: T.text }}>{selectedOrder.reception_checklist.notes}</span>
            </div>
          )}
        </Plate>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Recepción de vehículos</div>
          <div style={{ fontSize: 13, color: T.muted }}>{orders.length} recepciones registradas</div>
        </div>
        <Button onClick={() => setMode("new")}><Plus size={15} /> Nueva recepción</Button>
      </div>

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Todavía no hay recepciones registradas.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Placa", "Cliente", "Mecánico", "Recibido", "Estado", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const v = vehicleById(o.vehicle_id);
                  const c = customerById(o.customer_id);
                  const m = mechanicById(o.mechanic_id);
                  return (
                    <tr key={o.id} onClick={() => openDetail(o)} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px", color: T.text, ...mono, fontWeight: 600 }}>{v?.plate || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.text }}>{c?.name || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted }}>{m?.full_name || "Sin asignar"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, fontSize: 13 }}>{new Date(o.received_at).toLocaleDateString("es-GT")}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: statusColor[o.status] || T.muted }}>
                          {statusLabel[o.status] || o.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right", color: T.muted }}>→</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Plate>
    </div>
  );
}

// =========================================================
// Formulario: Nueva recepción
// =========================================================
function NuevaRecepcion({ token, companyId, branchId, vehicles, customers, mechanics, onCancel, onCreated, reloadCatalogs }) {
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [quickAdd, setQuickAdd] = useState(false);
  const [quickForm, setQuickForm] = useState({ customerName: "", customerPhone: "", plate: "", brand: "", model: "", year: "" });
  const [mechanicId, setMechanicId] = useState("");
  const [complaint, setComplaint] = useState("");
  const [fuelLevel, setFuelLevel] = useState("1/2");
  const [mileage, setMileage] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [notes, setNotes] = useState("");
  const [checklist, setChecklist] = useState(freshChecklist());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const customerNameOf = (id) => customers.find((c) => c.id === id)?.name || "";

  const matches = vehicleSearch.length
    ? vehicles.filter((v) =>
        [v.plate, v.brand, v.model, customerNameOf(v.customer_id)].filter(Boolean).join(" ").toLowerCase().includes(vehicleSearch.toLowerCase())
      ).slice(0, 8)
    : [];

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const selectedCustomer = customers.find((c) => c.id === selectedVehicle?.customer_id);

  function toggleItem(idx) {
    setChecklist((cl) => cl.map((it, i) => (i === idx ? { ...it, present: !it.present } : it)));
  }
  function noteItem(idx, note) {
    setChecklist((cl) => cl.map((it, i) => (i === idx ? { ...it, note } : it)));
  }

  async function saveQuickAdd() {
    setError("");
    try {
      if (!quickForm.customerName || !quickForm.plate) throw new Error("Nombre del cliente y placa son obligatorios.");
      const [customer] = await sb.from("customers").insert(token, {
        company_id: companyId, name: quickForm.customerName, phone: quickForm.customerPhone || null,
      });
      const [vehicle] = await sb.from("vehicles").insert(token, {
        company_id: companyId, customer_id: customer.id, plate: quickForm.plate.toUpperCase(),
        brand: quickForm.brand || null, model: quickForm.model || null,
        year: quickForm.year ? Number(quickForm.year) : null,
      });
      await reloadCatalogs();
      setSelectedVehicleId(vehicle.id);
      setQuickAdd(false);
      setVehicleSearch("");
    } catch (e) {
      setError(e.message);
    }
  }

  async function save() {
    setError("");
    if (!selectedVehicleId) { setError("Selecciona o agrega un vehículo."); return; }
    setSaving(true);
    try {
      const payload = {
        company_id: companyId,
        branch_id: branchId,
        customer_id: selectedVehicle.customer_id,
        vehicle_id: selectedVehicleId,
        mechanic_id: mechanicId || null,
        status: "recibido",
        reception_checklist: { fuel_level: fuelLevel, mileage: mileage ? Number(mileage) : null, items: checklist, notes },
        diagnostic: { complaint },
        estimated_delivery: estimatedDelivery ? new Date(estimatedDelivery).toISOString() : null,
        received_at: new Date().toISOString(),
        notes,
      };
      const [order] = await sb.from("work_orders").insert(token, payload);
      if (mileage) {
        await sb.from("vehicles").update(token, selectedVehicleId, { mileage: Number(mileage) });
      }
      onCreated(order);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <button onClick={onCancel} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Cancelar
      </button>

      <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text, marginBottom: 18 }}>Nueva recepción</div>

      <ErrorBanner msg={error} />

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Vehículo</div>

        {selectedVehicle ? (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 14px" }}>
            <div>
              <div style={{ color: T.text, ...mono, fontWeight: 600 }}>{selectedVehicle.plate}</div>
              <div style={{ fontSize: 12, color: T.muted }}>{selectedCustomer?.name} · {[selectedVehicle.brand, selectedVehicle.model].filter(Boolean).join(" ")}</div>
            </div>
            <button onClick={() => setSelectedVehicleId("")} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer" }}><X size={16} /></button>
          </div>
        ) : quickAdd ? (
          <div>
            <Field label="Nombre del cliente" value={quickForm.customerName} onChange={(e) => setQuickForm({ ...quickForm, customerName: e.target.value })} placeholder="Nombre completo" />
            <Field label="Teléfono del cliente" value={quickForm.customerPhone} onChange={(e) => setQuickForm({ ...quickForm, customerPhone: e.target.value })} placeholder="5555-5555" />
            <Field label="Placa" value={quickForm.plate} onChange={(e) => setQuickForm({ ...quickForm, plate: e.target.value.toUpperCase() })} placeholder="P123ABC" />
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ flex: 1 }}><Field label="Marca" value={quickForm.brand} onChange={(e) => setQuickForm({ ...quickForm, brand: e.target.value })} placeholder="BMW" /></div>
              <div style={{ flex: 1 }}><Field label="Modelo" value={quickForm.model} onChange={(e) => setQuickForm({ ...quickForm, model: e.target.value })} placeholder="E46" /></div>
              <div style={{ flex: 1 }}><Field label="Año" type="number" value={quickForm.year} onChange={(e) => setQuickForm({ ...quickForm, year: e.target.value })} placeholder="2005" /></div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Button style={{ flex: 1, justifyContent: "center" }} onClick={saveQuickAdd}>Guardar cliente y vehículo</Button>
              <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setQuickAdd(false)}>Cancelar</Button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ position: "relative" }}>
              <Search size={15} color={T.muted} style={{ position: "absolute", left: 12, top: 12 }} />
              <input
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Buscar por placa, marca o cliente…"
                style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px 10px 34px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box" }}
              />
            </div>
            {matches.length > 0 && (
              <div style={{ marginTop: 8, border: `1px solid ${T.border}`, borderRadius: 4, overflow: "hidden" }}>
                {matches.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => { setSelectedVehicleId(v.id); setVehicleSearch(""); }}
                    style={{ padding: "10px 14px", cursor: "pointer", borderBottom: `1px solid ${T.border}`, fontSize: 13 }}
                  >
                    <span style={{ color: T.text, ...mono, fontWeight: 600 }}>{v.plate}</span>
                    <span style={{ color: T.muted }}> — {customerNameOf(v.customer_id)} · {[v.brand, v.model].filter(Boolean).join(" ")}</span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setQuickAdd(true)} style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.accent2, cursor: "pointer", fontSize: 13 }}>
              <UserPlus size={14} /> Cliente o vehículo nuevo
            </button>
          </div>
        )}
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Datos de ingreso</div>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Motivo de ingreso / síntomas reportados</span>
          <textarea
            value={complaint}
            onChange={(e) => setComplaint(e.target.value)}
            rows={3}
            placeholder="Ej: cliente reporta ruido en frenos delanteros"
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 140px" }}>
            <Field label="Kilometraje" type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} placeholder="85000" />
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>
              <Fuel size={12} style={{ display: "inline", marginRight: 4 }} />Combustible
            </span>
            <select value={fuelLevel} onChange={(e) => setFuelLevel(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {FUEL_LEVELS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Mecánico</span>
            <select value={mechanicId} onChange={(e) => setMechanicId(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              <option value="">Sin asignar aún</option>
              {mechanics.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <Field label="Entrega estimada" type="date" value={estimatedDelivery} onChange={(e) => setEstimatedDelivery(e.target.value)} />
        </div>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 4 }}>Checklist de protección</div>
        <div style={{ fontSize: 12, color: T.muted, marginBottom: 14 }}>Desmarca lo que falte o esté dañado y agrega una nota.</div>
        {CHECKLIST_TEMPLATE.map((g) => (
          <div key={g.category} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, marginBottom: 8 }}>{g.category}</div>
            {checklist.map((item, idx) => item.category === g.category ? (
              <div key={item.label} style={{ padding: "6px 0", borderBottom: `1px solid ${T.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    onClick={() => toggleItem(idx)}
                    style={{
                      width: 18, height: 18, borderRadius: 4, border: `1px solid ${item.present ? T.success : T.danger}`,
                      background: item.present ? T.success : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
                    }}
                  >
                    {item.present && <Check size={13} color="#0B0D10" />}
                  </button>
                  <span style={{ fontSize: 13, color: T.text, flex: 1 }}>{item.label}</span>
                </div>
                {!item.present && (
                  <input
                    value={item.note}
                    onChange={(e) => noteItem(idx, e.target.value)}
                    placeholder="Nota (opcional)"
                    style={{ marginTop: 6, marginLeft: 28, width: "calc(100% - 28px)", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "6px 10px", color: T.text, fontSize: 12, outline: "none", boxSizing: "border-box" }}
                  />
                )}
              </div>
            ) : null)}
          </div>
        ))}
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 20 }}>
        <label style={{ display: "block" }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Notas generales</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>
      </Plate>

      <div style={{ display: "flex", gap: 10, marginBottom: 40 }}>
        <Button style={{ flex: 1, justifyContent: "center" }} disabled={saving} onClick={save}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : "Registrar recepción"}
        </Button>
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

// =========================================================
// Módulo: En Taller — seguimiento, diagnóstico, repuestos y mano de obra
// =========================================================
function TallerView({ token, companyId }) {
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [showDelivered, setShowDelivered] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ord, veh, cust, mech] = await Promise.all([
        sb.from("work_orders").select(token, "*", `&company_id=eq.${companyId}&order=received_at.desc`),
        sb.from("vehicles").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("customers").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("mechanics").select(token, "*", `&company_id=eq.${companyId}&active=eq.true&order=full_name`),
      ]);
      setOrders(ord || []);
      setVehicles(veh || []);
      setCustomers(cust || []);
      setMechanics(mech || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  const vehicleById = (id) => vehicles.find((v) => v.id === id);
  const customerById = (id) => customers.find((c) => c.id === id);

  const visibleOrders = orders.filter((o) => (showDelivered ? true : o.status !== "entregado"));
  const selected = orders.find((o) => o.id === selectedId);

  if (selected) {
    return (
      <TallerDetail
        token={token}
        order={selected}
        vehicle={vehicleById(selected.vehicle_id)}
        customer={customerById(selected.customer_id)}
        mechanics={mechanics}
        onBack={() => setSelectedId(null)}
        onSaved={async () => { await load(); }}
      />
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>En taller</div>
          <div style={{ fontSize: 13, color: T.muted }}>{visibleOrders.length} orden(es) activas</div>
        </div>
        <button
          onClick={() => setShowDelivered((s) => !s)}
          style={{ fontSize: 12, color: T.accent2, background: "none", border: "none", cursor: "pointer" }}
        >
          {showDelivered ? "Ocultar entregadas" : "Mostrar entregadas"}
        </button>
      </div>

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : visibleOrders.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>No hay órdenes activas. Ve a Recepción para crear una.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Placa", "Cliente", "Mecánico", "Total", "Estado", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((o) => {
                  const v = vehicleById(o.vehicle_id);
                  const c = customerById(o.customer_id);
                  const m = mechanics.find((mm) => mm.id === o.mechanic_id);
                  return (
                    <tr key={o.id} onClick={() => setSelectedId(o.id)} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px", color: T.text, ...mono, fontWeight: 600 }}>{v?.plate || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.text }}>{c?.name || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted }}>{m?.full_name || "Sin asignar"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{o.total_amount ? `Q${Number(o.total_amount).toFixed(2)}` : "—"}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: STATUS_COLORS[o.status] || T.muted }}>
                          {STATUS_LABELS[o.status] || o.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right", color: T.muted }}>→</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Plate>
    </div>
  );
}

function TallerDetail({ token, order, vehicle, customer, mechanics, onBack, onSaved }) {
  const [mechanicId, setMechanicId] = useState(order.mechanic_id || "");
  const [mechanicNotes, setMechanicNotes] = useState(order.diagnostic?.mechanic_notes || "");
  const [parts, setParts] = useState(order.parts_used || []);
  const [partForm, setPartForm] = useState({ name: "", qty: 1, unit_price: "" });
  const [laborDetails, setLaborDetails] = useState(order.labor_details || "");
  const [laborAmount, setLaborAmount] = useState(order.labor_amount || 0);
  const [status, setStatus] = useState(order.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  const partsTotal = parts.reduce((sum, p) => sum + Number(p.qty || 0) * Number(p.unit_price || 0), 0);
  const total = partsTotal + Number(laborAmount || 0);

  function addPart() {
    if (!partForm.name || !partForm.unit_price) return;
    setParts((p) => [...p, { name: partForm.name, qty: Number(partForm.qty) || 1, unit_price: Number(partForm.unit_price) }]);
    setPartForm({ name: "", qty: 1, unit_price: "" });
  }
  function removePart(idx) {
    setParts((p) => p.filter((_, i) => i !== idx));
  }

  const MAIN_FLOW = STATUS_FLOW.filter((s) => s !== "entregado"); // recibido, en_diagnostico, en_reparacion, terminado
  const currentStepIdx = MAIN_FLOW.indexOf(status); // -1 cuando status === "esperando_piezas"
  const isPaused = status === "esperando_piezas";
  const canPause = status === "en_diagnostico" || status === "en_reparacion";

  async function persist(extra = {}) {
    setError("");
    setSaving(true);
    try {
      const payload = {
        mechanic_id: mechanicId || null,
        diagnostic: { ...order.diagnostic, mechanic_notes: mechanicNotes },
        parts_used: parts,
        labor_details: laborDetails,
        labor_amount: Number(laborAmount) || 0,
        total_amount: total,
        status,
        ...extra,
      };
      await sb.from("work_orders").update(token, order.id, payload);
      await onSaved();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function advanceStatus() {
    const next = MAIN_FLOW[currentStepIdx + 1];
    if (!next || next === "entregado") return; // la entrega se marca en Checkout
    setStatus(next);
    persist({ status: next });
  }

  function pauseForParts() {
    setStatus("esperando_piezas");
    persist({ status: "esperando_piezas" });
  }

  function resumeTo(stage) {
    setStatus(stage);
    persist({ status: stage });
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Volver a En taller
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>{vehicle?.plate || "Vehículo"}</div>
          <div style={{ fontSize: 13, color: T.muted }}>{customer?.name} · {[vehicle?.brand, vehicle?.model].filter(Boolean).join(" ")}</div>
        </div>
      </div>

      <ErrorBanner msg={error} />

      {/* Stepper de estado */}
      <Plate style={{ padding: 18, marginBottom: 16 }}>
        {isPaused ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 20, background: STATUS_COLORS.esperando_piezas, color: "#fff", width: "fit-content", fontSize: 12, fontWeight: 700 }}>
              <AlertTriangle size={14} /> Esperando piezas
            </div>
            <div style={{ fontSize: 12, color: T.muted, marginTop: 10, marginBottom: 12 }}>
              El trabajo está en pausa. Cuando lleguen las piezas, retoma desde donde se quedó:
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="ghost" disabled={saving} onClick={() => resumeTo("en_diagnostico")}>Reanudar en diagnóstico</Button>
              <Button disabled={saving} onClick={() => resumeTo("en_reparacion")}>Reanudar en reparación</Button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
              {MAIN_FLOW.map((s, i) => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div style={{
                    padding: "6px 12px", borderRadius: 20, fontSize: 12,
                    background: i <= currentStepIdx ? STATUS_COLORS[s] : "transparent",
                    color: i <= currentStepIdx ? "#0B0D10" : T.muted,
                    border: `1px solid ${i <= currentStepIdx ? STATUS_COLORS[s] : T.border}`,
                    fontWeight: i === currentStepIdx ? 700 : 500,
                  }}>
                    {STATUS_LABELS[s]}
                  </div>
                  {i < MAIN_FLOW.length - 1 && <ChevronRight size={14} color={T.border} />}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              {currentStepIdx < MAIN_FLOW.length - 1 && (
                <Button onClick={advanceStatus} disabled={saving}>
                  Marcar como "{STATUS_LABELS[MAIN_FLOW[currentStepIdx + 1]]}"
                </Button>
              )}
              {canPause && (
                <Button variant="ghost" disabled={saving} onClick={pauseForParts}>
                  <AlertTriangle size={14} /> Esperando piezas
                </Button>
              )}
            </div>
            {status === "terminado" && (
              <div style={{ marginTop: 12, fontSize: 12, color: T.muted }}>
                Listo para entregar — el siguiente paso es el módulo de Checkout.
              </div>
            )}
          </>
        )}
      </Plate>

      {order.diagnostic?.complaint && (
        <Plate style={{ padding: 18, marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Motivo de ingreso (recepción)</div>
          <div style={{ fontSize: 13, color: T.text }}>{order.diagnostic.complaint}</div>
        </Plate>
      )}

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Diagnóstico</div>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Mecánico asignado</span>
          <select value={mechanicId} onChange={(e) => setMechanicId(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
            <option value="">Sin asignar</option>
            {mechanics.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
          </select>
        </label>
        <label style={{ display: "block" }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Diagnóstico del mecánico</span>
          <textarea
            value={mechanicNotes}
            onChange={(e) => setMechanicNotes(e.target.value)}
            rows={4}
            placeholder="Ej: se revisó sistema de frenos, pastillas delanteras desgastadas al 90%, se recomienda cambio"
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Repuestos utilizados</div>

        {parts.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            {parts.map((p, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${T.border}`, fontSize: 13 }}>
                <div style={{ color: T.text }}>{p.name} <span style={{ color: T.muted }}>× {p.qty}</span></div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: T.muted, ...mono }}>Q{(p.qty * p.unit_price).toFixed(2)}</span>
                  <button onClick={() => removePart(idx)} style={{ background: "none", border: "none", color: T.danger, cursor: "pointer" }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "2 1 160px" }}>
            <Field label="Repuesto" value={partForm.name} onChange={(e) => setPartForm({ ...partForm, name: e.target.value })} placeholder="Pastillas de freno" />
          </div>
          <div style={{ flex: "1 1 70px" }}>
            <Field label="Cant." type="number" value={partForm.qty} onChange={(e) => setPartForm({ ...partForm, qty: e.target.value })} />
          </div>
          <div style={{ flex: "1 1 100px" }}>
            <Field label="Precio unit." type="number" value={partForm.unit_price} onChange={(e) => setPartForm({ ...partForm, unit_price: e.target.value })} placeholder="0.00" />
          </div>
          <Button variant="ghost" style={{ marginBottom: 14 }} onClick={addPart}><PackagePlus size={14} /> Agregar</Button>
        </div>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Mano de obra</div>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Descripción del trabajo</span>
          <textarea
            value={laborDetails}
            onChange={(e) => setLaborDetails(e.target.value)}
            rows={2}
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>
        <Field label="Costo de mano de obra (Q)" type="number" value={laborAmount} onChange={(e) => setLaborAmount(e.target.value)} placeholder="0.00" />
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: T.muted, marginBottom: 6 }}>
          <span>Repuestos</span><span style={{ ...mono }}>Q{partsTotal.toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: T.muted, marginBottom: 10 }}>
          <span>Mano de obra</span><span style={{ ...mono }}>Q{Number(laborAmount || 0).toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, borderTop: `1px solid ${T.border}`, ...display, fontSize: 18, fontWeight: 600, color: T.text }}>
          <span>Total</span><span style={{ ...mono, color: T.accent }}>Q{total.toFixed(2)}</span>
        </div>
      </Plate>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 40 }}>
        <Button disabled={saving} onClick={() => persist()}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <><Save size={14} /> Guardar cambios</>}
        </Button>
        {savedFlash && <span style={{ fontSize: 12, color: T.success }}>Guardado ✓</span>}
      </div>
    </div>
  );
}

// =========================================================
// Módulo: Checkout — entrega del vehículo al cliente
// =========================================================
function CheckoutView({ token, companyId }) {
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ord, veh, cust, mech, comp] = await Promise.all([
        sb.from("work_orders").select(token, "*", `&company_id=eq.${companyId}&order=received_at.desc`),
        sb.from("vehicles").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("customers").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("mechanics").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("companies").select(token, "*", `&id=eq.${companyId}`),
      ]);
      setOrders(ord || []);
      setVehicles(veh || []);
      setCustomers(cust || []);
      setMechanics(mech || []);
      setCompany(comp?.[0] || null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  const vehicleById = (id) => vehicles.find((v) => v.id === id);
  const customerById = (id) => customers.find((c) => c.id === id);
  const mechanicById = (id) => mechanics.find((m) => m.id === id);

  const visible = orders.filter((o) => (showAll ? o.status === "entregado" : o.status === "terminado"));
  const selected = orders.find((o) => o.id === selectedId);

  if (selected && company) {
    return (
      <CheckoutDetail
        token={token}
        order={selected}
        vehicle={vehicleById(selected.vehicle_id)}
        customer={customerById(selected.customer_id)}
        mechanic={mechanicById(selected.mechanic_id)}
        company={company}
        onBack={() => setSelectedId(null)}
        onDone={async () => { await load(); setSelectedId(null); }}
      />
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Checkout</div>
          <div style={{ fontSize: 13, color: T.muted }}>
            {showAll ? "Vehículos ya entregados" : "Listos para entregar"} — {visible.length}
          </div>
        </div>
        <button onClick={() => setShowAll((s) => !s)} style={{ fontSize: 12, color: T.accent2, background: "none", border: "none", cursor: "pointer" }}>
          {showAll ? "Ver pendientes de entrega" : "Ver historial de entregados"}
        </button>
      </div>

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : visible.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>
            {showAll ? "Todavía no hay vehículos entregados." : "No hay vehículos listos para entrega. Márcalos como \"Listo para entrega\" en En taller."}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Placa", "Cliente", "Total", "Estado", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((o) => {
                  const v = vehicleById(o.vehicle_id);
                  const c = customerById(o.customer_id);
                  return (
                    <tr key={o.id} onClick={() => setSelectedId(o.id)} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px", color: T.text, ...mono, fontWeight: 600 }}>{v?.plate || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.text }}>{c?.name || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, ...mono, fontSize: 13 }}>{o.total_amount ? `Q${Number(o.total_amount).toFixed(2)}` : "—"}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: STATUS_COLORS[o.status] || T.muted }}>
                          {STATUS_LABELS[o.status] || o.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right", color: T.muted }}>→</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Plate>
    </div>
  );
}

function CheckoutDetail({ token, order, vehicle, customer, mechanic, company, onBack, onDone }) {
  const receptionItems = order.reception_checklist?.items || [];
  const [checklist, setChecklist] = useState(
    receptionItems.length ? receptionItems.map((i) => ({ ...i, present: true, note: "" })) : freshChecklist()
  );
  const [mileageOut, setMileageOut] = useState(vehicle?.mileage || "");
  const [fuelOut, setFuelOut] = useState(order.reception_checklist?.fuel_level || "1/2");
  const [paymentCollected, setPaymentCollected] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(order.status === "entregado");
  const [deliveredOrder, setDeliveredOrder] = useState(order.status === "entregado" ? order : null);

  const alreadyPaid = order.advance_amount ? Number(order.advance_amount) : 0;
  const balance = Math.max(Number(order.total_amount || 0) - alreadyPaid, 0);

  function toggleItem(idx) {
    setChecklist((cl) => cl.map((it, i) => (i === idx ? { ...it, present: !it.present } : it)));
  }
  function noteItem(idx, note) {
    setChecklist((cl) => cl.map((it, i) => (i === idx ? { ...it, note } : it)));
  }

  // Detecta daños nuevos: estaba OK en recepción y ahora no
  const newIssues = checklist.filter((item, idx) => {
    const atReception = receptionItems.find((r) => r.label === item.label);
    return atReception?.present && !item.present;
  });

  async function confirmDelivery() {
    setError("");
    setSaving(true);
    try {
      const payload = {
        status: "entregado",
        delivered_at: new Date().toISOString(),
        delivery_checklist: {
          fuel_level: fuelOut,
          mileage: mileageOut ? Number(mileageOut) : null,
          items: checklist,
          notes,
          payment_collected: paymentCollected ? Number(paymentCollected) : 0,
          payment_method: paymentMethod,
        },
      };
      const [updated] = await sb.from("work_orders").update(token, order.id, payload);
      if (mileageOut) {
        await sb.from("vehicles").update(token, order.vehicle_id, { mileage: Number(mileageOut) });
      }
      setDeliveredOrder(updated);
      setDone(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (done && deliveredOrder) {
    return (
      <div style={{ maxWidth: 640 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Volver a Checkout
        </button>

        <Plate style={{ padding: 24, textAlign: "center", marginBottom: 20 }}>
          <Check size={28} color={T.success} style={{ marginBottom: 10 }} />
          <div style={{ ...display, fontSize: 20, fontWeight: 600, color: T.text, marginBottom: 4 }}>Vehículo entregado</div>
          <div style={{ fontSize: 13, color: T.muted }}>{vehicle?.plate} — {customer?.name}</div>
        </Plate>

        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          <Button onClick={() => sendWhatsApp({ kind: "delivery", company, customer, vehicle, order: { ...deliveredOrder, reception_checklist: deliveredOrder.delivery_checklist } })}>
            <Share2 size={14} /> Enviar por WhatsApp
          </Button>
          <Button variant="ghost" onClick={() => printChecklist({ kind: "delivery", company, customer, vehicle, order: { ...deliveredOrder, reception_checklist: deliveredOrder.delivery_checklist } })}>
            <Printer size={14} /> Imprimir / PDF
          </Button>
          <Button variant="ghost" onClick={onDone}>Volver a la lista</Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Volver a Checkout
      </button>

      <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text, marginBottom: 4 }}>{vehicle?.plate || "Vehículo"}</div>
      <div style={{ fontSize: 13, color: T.muted, marginBottom: 18 }}>{customer?.name} · {[vehicle?.brand, vehicle?.model].filter(Boolean).join(" ")} · Mecánico: {mechanic?.full_name || "Sin asignar"}</div>

      <ErrorBanner msg={error} />

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: T.muted, marginBottom: 6 }}>
          <span>Total de la orden</span><span style={{ ...mono, color: T.text }}>Q{Number(order.total_amount || 0).toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: T.muted, marginBottom: 10 }}>
          <span>Anticipo ya pagado</span><span style={{ ...mono, color: T.text }}>Q{alreadyPaid.toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, borderTop: `1px solid ${T.border}`, ...display, fontSize: 16, fontWeight: 600, color: T.text, marginBottom: 14 }}>
          <span>Saldo pendiente</span><span style={{ ...mono, color: T.accent }}>Q{balance.toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Cobrado en la entrega (Q)" type="number" value={paymentCollected} onChange={(e) => setPaymentCollected(e.target.value)} placeholder={balance.toFixed(2)} />
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Método de pago</span>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Datos de salida</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Kilometraje de salida" type="number" value={mileageOut} onChange={(e) => setMileageOut(e.target.value)} />
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>
              <Fuel size={12} style={{ display: "inline", marginRight: 4 }} />Combustible de salida
            </span>
            <select value={fuelOut} onChange={(e) => setFuelOut(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {FUEL_LEVELS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>
      </Plate>

      {newIssues.length > 0 && (
        <div style={{ background: "rgba(248,81,73,0.1)", border: `1px solid ${T.danger}`, borderRadius: 4, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10 }}>
          <AlertTriangle size={16} color={T.danger} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 13, color: T.danger }}>
            {newIssues.length} ítem(s) que estaban bien en la recepción ahora aparecen marcados como faltantes o dañados. Revísalos antes de entregar.
          </div>
        </div>
      )}

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ ...display, fontSize: 15, fontWeight: 600, color: T.text, marginBottom: 4 }}>Checklist de entrega</div>
        <div style={{ fontSize: 12, color: T.muted, marginBottom: 14 }}>Compáralo contra lo que se anotó en la recepción.</div>
        {CHECKLIST_TEMPLATE.map((g) => (
          <div key={g.category} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, marginBottom: 8 }}>{g.category}</div>
            {checklist.map((item, idx) => {
              if (item.category !== g.category) return null;
              const atReception = receptionItems.find((r) => r.label === item.label);
              return (
                <div key={item.label} style={{ padding: "6px 0", borderBottom: `1px solid ${T.border}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                      onClick={() => toggleItem(idx)}
                      style={{
                        width: 18, height: 18, borderRadius: 4, border: `1px solid ${item.present ? T.success : T.danger}`,
                        background: item.present ? T.success : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
                      }}
                    >
                      {item.present && <Check size={13} color="#0B0D10" />}
                    </button>
                    <span style={{ fontSize: 13, color: T.text, flex: 1 }}>{item.label}</span>
                    {atReception && !atReception.present && (
                      <span style={{ fontSize: 10, color: T.muted, textTransform: "uppercase" }}>Ya en recepción</span>
                    )}
                  </div>
                  {!item.present && (
                    <input
                      value={item.note}
                      onChange={(e) => noteItem(idx, e.target.value)}
                      placeholder="Nota (opcional)"
                      style={{ marginTop: 6, marginLeft: 28, width: "calc(100% - 28px)", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "6px 10px", color: T.text, fontSize: 12, outline: "none", boxSizing: "border-box" }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 20 }}>
        <label style={{ display: "block" }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Notas de entrega</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>
      </Plate>

      <Button style={{ width: "100%", justifyContent: "center", marginBottom: 40 }} disabled={saving} onClick={confirmDelivery}>
        {saving ? <Loader2 size={16} className="animate-spin" /> : <><ExitIcon size={15} /> Confirmar entrega</>}
      </Button>
    </div>
  );
}

function buildReceiptWhatsAppText({ company, customer, vehicle, receipt }) {
  const lines = [
    `*${company.name}*`,
    `🧾 *Recibo de anticipo*`,
    ``,
    `No. recibo: ${receipt.receipt_number}`,
    `Cliente: ${customer?.name || "—"}`,
    `Vehículo: ${vehicle?.plate || "—"} — ${[vehicle?.brand, vehicle?.model].filter(Boolean).join(" ") || "—"}`,
    `Monto recibido: Q${Number(receipt.amount).toFixed(2)}`,
    `Método de pago: ${receipt.payment_method}`,
    `Fecha: ${new Date(receipt.created_at).toLocaleString("es-GT")}`,
    ``,
    `_Este recibo confirma el anticipo entregado por el cliente. Consérvalo como respaldo del pago._`,
  ];
  return lines.join("\n");
}

function sendReceiptWhatsApp({ company, customer, vehicle, receipt }) {
  const text = encodeURIComponent(buildReceiptWhatsAppText({ company, customer, vehicle, receipt }));
  const phone = cleanPhoneGT(customer?.phone);
  const base = phone ? `https://wa.me/${phone}` : `https://wa.me/`;
  window.open(`${base}?text=${text}`, "_blank");
}

function printReceipt({ company, customer, vehicle, receipt, order }) {
  const win = window.open("", "_blank", "width=600,height=760");
  if (!win) return;
  const balance = Math.max(Number(order?.total_amount || 0) - Number(order?.advance_amount || 0), 0);
  win.document.write(`
    <html>
      <head>
        <title>Recibo ${esc(receipt.receipt_number)}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #111; max-width: 480px; margin: 0 auto; }
          h1 { font-size: 18px; margin-bottom: 2px; }
          h2 { font-size: 13px; color: #555; font-weight: normal; margin-top: 0; }
          .box { border: 1px solid #ccc; border-radius: 6px; padding: 18px; margin-top: 18px; }
          .row { display: flex; justify-content: space-between; font-size: 13px; padding: 5px 0; border-bottom: 1px solid #eee; }
          .amount { font-size: 26px; font-weight: bold; text-align: center; margin: 18px 0; }
          .sign { margin-top: 60px; border-top: 1px solid #333; padding-top: 6px; width: 220px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>${esc(company.name)}</h1>
        <h2>Recibo de anticipo No. ${esc(receipt.receipt_number)}</h2>
        <div class="box">
          <div class="row"><span>Fecha</span><span>${esc(new Date(receipt.created_at).toLocaleString("es-GT"))}</span></div>
          <div class="row"><span>Cliente</span><span>${esc(customer?.name) || "—"}</span></div>
          <div class="row"><span>Vehículo</span><span>${esc(vehicle?.plate) || "—"} ${esc([vehicle?.brand, vehicle?.model].filter(Boolean).join(" "))}</span></div>
          <div class="row"><span>Método de pago</span><span>${esc(receipt.payment_method)}</span></div>
          ${order ? `<div class="row"><span>Total de la orden</span><span>Q${Number(order.total_amount || 0).toFixed(2)}</span></div>
          <div class="row"><span>Saldo pendiente</span><span>Q${balance.toFixed(2)}</span></div>` : ""}
        </div>
        <div class="amount">Q${Number(receipt.amount).toFixed(2)}</div>
        <div class="sign">Firma de quien recibe</div>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `);
  win.document.close();
}

// =========================================================
// Módulo: Recibo de anticipo
// =========================================================
function ReciboView({ token, companyId }) {
  const [mode, setMode] = useState("list"); // list | new | receipt
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastReceipt, setLastReceipt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pay, ord, veh, cust, comp] = await Promise.all([
        sb.from("payments").select(token, "*", `&company_id=eq.${companyId}&order=created_at.desc`),
        sb.from("work_orders").select(token, "*", `&company_id=eq.${companyId}&status=neq.entregado&order=received_at.desc`),
        sb.from("vehicles").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("customers").select(token, "*", `&company_id=eq.${companyId}`),
        sb.from("companies").select(token, "*", `&id=eq.${companyId}`),
      ]);
      setPayments(pay || []);
      setOrders(ord || []);
      setVehicles(veh || []);
      setCustomers(cust || []);
      setCompany(comp?.[0] || null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  const orderOfPayment = (p) => orders.find((o) => o.id === p.work_order_id);
  const vehicleOfOrder = (o) => vehicles.find((v) => v.id === o?.vehicle_id);
  const customerOfOrder = (o) => customers.find((c) => c.id === o?.customer_id);

  function handleCreated(receipt) {
    setLastReceipt(receipt);
    setMode("receipt");
    load();
  }

  if (mode === "new") {
    return (
      <NuevoRecibo
        token={token}
        companyId={companyId}
        orders={orders}
        vehicles={vehicles}
        customers={customers}
        payments={payments}
        onCancel={() => setMode("list")}
        onCreated={handleCreated}
      />
    );
  }

  if (mode === "receipt" && lastReceipt && company) {
    const order = orders.find((o) => o.id === lastReceipt.work_order_id);
    const vehicle = vehicleOfOrder(order);
    const customer = customerOfOrder(order);
    return (
      <div style={{ maxWidth: 480 }}>
        <button onClick={() => setMode("list")} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Volver a recibos
        </button>
        <Plate style={{ padding: 24, textAlign: "center", marginBottom: 20 }}>
          <Receipt size={26} color={T.accent} style={{ marginBottom: 10 }} />
          <div style={{ ...display, fontSize: 20, fontWeight: 600, color: T.text, marginBottom: 4 }}>Recibo No. {lastReceipt.receipt_number}</div>
          <div style={{ fontSize: 13, color: T.muted, marginBottom: 12 }}>{customer?.name} · {vehicle?.plate}</div>
          <div style={{ ...display, fontSize: 30, fontWeight: 700, color: T.accent }}>Q{Number(lastReceipt.amount).toFixed(2)}</div>
        </Plate>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button onClick={() => sendReceiptWhatsApp({ company, customer, vehicle, receipt: lastReceipt })}><Share2 size={14} /> Enviar por WhatsApp</Button>
          <Button variant="ghost" onClick={() => printReceipt({ company, customer, vehicle, receipt: lastReceipt, order })}><Printer size={14} /> Imprimir / PDF</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Recibos de anticipo</div>
          <div style={{ fontSize: 13, color: T.muted }}>{payments.length} registrados</div>
        </div>
        <Button onClick={() => setMode("new")} disabled={orders.length === 0}><Plus size={15} /> Nuevo recibo</Button>
      </div>

      {orders.length === 0 && !loading && (
        <div style={{ background: "rgba(76,139,245,0.1)", border: `1px solid ${T.accent2}`, color: T.accent2, padding: "10px 14px", borderRadius: 4, fontSize: 13, marginBottom: 16 }}>
          No hay órdenes activas (pendientes de entrega) para registrar un anticipo.
        </div>
      )}

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : payments.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Todavía no hay recibos registrados.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Recibo", "Cliente", "Vehículo", "Monto", "Método", "Fecha", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const o = orderOfPayment(p);
                  const v = vehicleOfOrder(o);
                  const c = customerOfOrder(o);
                  return (
                    <tr key={p.id} onClick={() => { setLastReceipt(p); setMode("receipt"); }} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px", color: T.text, ...mono }}>{p.receipt_number}</td>
                      <td style={{ padding: "12px 16px", color: T.text }}>{c?.name || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, ...mono }}>{v?.plate || "—"}</td>
                      <td style={{ padding: "12px 16px", color: T.accent, ...mono, fontWeight: 600 }}>Q{Number(p.amount).toFixed(2)}</td>
                      <td style={{ padding: "12px 16px", color: T.muted }}>{p.payment_method}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, fontSize: 13 }}>{new Date(p.created_at).toLocaleDateString("es-GT")}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right", color: T.muted }}>→</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Plate>
    </div>
  );
}

function NuevoRecibo({ token, companyId, orders, vehicles, customers, payments, onCancel, onCreated }) {
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const vehicleOf = (o) => vehicles.find((v) => v.id === o?.vehicle_id);
  const customerOf = (o) => customers.find((c) => c.id === o?.customer_id);
  const selectedOrder = orders.find((o) => o.id === orderId);
  const balance = selectedOrder ? Math.max(Number(selectedOrder.total_amount || 0) - Number(selectedOrder.advance_amount || 0), 0) : 0;

  async function save() {
    setError("");
    try {
      if (!orderId) throw new Error("Selecciona una orden de trabajo.");
      if (!amount || Number(amount) <= 0) throw new Error("Ingresa un monto válido.");
      setSaving(true);
      const receiptNumber = `A-${String(payments.length + 1).padStart(5, "0")}`;
      const [receipt] = await sb.from("payments").insert(token, {
        company_id: companyId,
        work_order_id: orderId,
        amount: Number(amount),
        payment_method: paymentMethod,
        receipt_number: receiptNumber,
      });
      const newAdvance = Number(selectedOrder.advance_amount || 0) + Number(amount);
      await sb.from("work_orders").update(token, orderId, { advance_amount: newAdvance });
      onCreated(receipt);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <button onClick={onCancel} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Cancelar
      </button>
      <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text, marginBottom: 18 }}>Nuevo recibo de anticipo</div>

      <ErrorBanner msg={error} />

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Orden de trabajo</span>
          <select value={orderId} onChange={(e) => setOrderId(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
            <option value="">Selecciona un vehículo en taller…</option>
            {orders.map((o) => {
              const v = vehicleOf(o);
              const c = customerOf(o);
              return <option key={o.id} value={o.id}>{v?.plate || "—"} — {c?.name || "—"}</option>;
            })}
          </select>
        </label>

        {selectedOrder && (
          <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 14px", marginBottom: 14, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: T.muted }}><span>Total de la orden</span><span style={{ ...mono }}>Q{Number(selectedOrder.total_amount || 0).toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", color: T.muted }}><span>Ya pagado</span><span style={{ ...mono }}>Q{Number(selectedOrder.advance_amount || 0).toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", color: T.text, fontWeight: 600, marginTop: 4 }}><span>Saldo</span><span style={{ ...mono }}>Q{balance.toFixed(2)}</span></div>
          </div>
        )}

        <Field label="Monto del anticipo (Q)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={balance ? balance.toFixed(2) : "0.00"} />

        <label style={{ display: "block" }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Método de pago</span>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
      </Plate>

      <Button style={{ width: "100%", justifyContent: "center" }} disabled={saving} onClick={save}>
        {saving ? <Loader2 size={16} className="animate-spin" /> : "Generar recibo"}
      </Button>
    </div>
  );
}

// =========================================================
// Módulo: Configuración FEL (solo admin)
// Una configuración general de empresa + overrides opcionales por sucursal
// =========================================================
const FEL_PROVIDERS = ["Digifact", "Infile", "MegaPrint", "Guatefacturas", "Solución Factible", "Otro"];
const TIPO_FACTURA_OPTIONS = ["FACT", "FPEQ", "FCAM", "FCAP"];
const AMBIENTE_OPTIONS = [
  { value: "pruebas", label: "Pruebas / Sandbox" },
  { value: "produccion", label: "Producción" },
];

function emptyFelForm() {
  return {
    proveedor: FEL_PROVIDERS[0],
    proveedor_otro: "",
    ambiente: "produccion",
    nit_emisor: "",
    nombre_legal: "",
    direccion: "",
    codigo_establecimiento: "",
    tipo_factura: TIPO_FACTURA_OPTIONS[0],
    usuario_fel: "",
    password_fel: "",
    token: "",
    extra_config: "",
  };
}

function rowToForm(r) {
  const isKnown = FEL_PROVIDERS.includes(r.proveedor);
  return {
    proveedor: isKnown ? (r.proveedor || FEL_PROVIDERS[0]) : "Otro",
    proveedor_otro: isKnown ? "" : (r.proveedor || ""),
    ambiente: r.ambiente || "produccion",
    nit_emisor: r.nit_emisor || "",
    nombre_legal: r.nombre_legal || "",
    direccion: r.direccion || "",
    codigo_establecimiento: r.codigo_establecimiento || "",
    tipo_factura: r.tipo_factura || TIPO_FACTURA_OPTIONS[0],
    usuario_fel: r.usuario_fel || "",
    password_fel: r.password_fel || "",
    token: r.token || "",
    extra_config: r.extra_config ? JSON.stringify(r.extra_config, null, 2) : "",
  };
}

function FelConfigView({ token, companyId, branches }) {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedBranch, setExpandedBranch] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await sb.from("company_fel_config").select(token, "*", `&company_id=eq.${companyId}`);
      setConfigs(rows || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, companyId]);

  useEffect(() => { load(); }, [load]);

  const generalConfig = configs.find((c) => !c.branch_id);
  const configForBranch = (branchId) => configs.find((c) => c.branch_id === branchId);

  return (
    <div style={{ maxWidth: 560 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <Settings size={20} color={T.accent} />
        <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Configuración FEL</div>
      </div>
      <div style={{ fontSize: 13, color: T.muted, marginBottom: 18 }}>
        Certificador y credenciales de facturación electrónica. Define una configuración general y, si alguna
        sucursal factura con su propio código de establecimiento, agrégale un override aquí abajo.
      </div>

      <div style={{ display: "flex", gap: 10, background: "rgba(245,165,36,0.08)", border: `1px solid ${T.accent}`, borderRadius: 4, padding: "12px 16px", marginBottom: 18 }}>
        <ShieldAlert size={16} color={T.accent} style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: 12, color: T.text, lineHeight: 1.5 }}>
          Estas credenciales quedan protegidas por RLS (solo esta empresa las puede leer), pero viajan al navegador.
          Para producción real, las llamadas reales al certificador deberían salir de una Edge Function de Supabase,
          no directo desde el cliente. Esto sirve para tener la configuración lista mientras se conecta esa parte.
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
      ) : (
        <>
          <ErrorBanner msg={error} />

          <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 10 }}>
            Configuración general (toda la empresa)
          </div>
          <Plate style={{ padding: 20, marginBottom: 24 }}>
            <FelConfigForm
              token={token}
              companyId={companyId}
              branchId={null}
              existing={generalConfig}
              onSaved={load}
            />
          </Plate>

          <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 10 }}>
            Overrides por sucursal (opcional)
          </div>
          {branches.length === 0 ? (
            <div style={{ fontSize: 13, color: T.muted }}>No hay sucursales registradas todavía.</div>
          ) : (
            branches.map((b) => {
              const cfg = configForBranch(b.id);
              const isOpen = expandedBranch === b.id;
              return (
                <Plate key={b.id} style={{ padding: 16, marginBottom: 10 }}>
                  <button
                    onClick={() => setExpandedBranch(isOpen ? null : b.id)}
                    style={{ width: "100%", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", padding: 0 }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <MapPin size={14} color={T.muted} />
                      <span style={{ fontSize: 14, color: T.text }}>{b.name}</span>
                      <span style={{ fontSize: 11, color: cfg ? T.success : T.muted, border: `1px solid ${cfg ? T.success : T.border}`, borderRadius: 12, padding: "2px 8px" }}>
                        {cfg ? `Config. propia (${cfg.proveedor})` : "Usa la configuración general"}
                      </span>
                    </div>
                    {isOpen ? <ChevronUp size={16} color={T.muted} /> : <ChevronDown size={16} color={T.muted} />}
                  </button>

                  {isOpen && (
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${T.border}` }}>
                      <FelConfigForm
                        token={token}
                        companyId={companyId}
                        branchId={b.id}
                        existing={cfg}
                        onSaved={load}
                        allowDelete
                      />
                    </div>
                  )}
                </Plate>
              );
            })
          )}
        </>
      )}
    </div>
  );
}

function FelConfigForm({ token, companyId, branchId, existing, onSaved, allowDelete }) {
  const [form, setForm] = useState(existing ? rowToForm(existing) : emptyFelForm());
  const [showSecrets, setShowSecrets] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => { setForm(existing ? rowToForm(existing) : emptyFelForm()); }, [existing]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save() {
    setError("");
    setSaving(true);
    try {
      let extraParsed = null;
      if (form.extra_config.trim()) {
        try {
          extraParsed = JSON.parse(form.extra_config);
        } catch {
          throw new Error("La configuración adicional debe ser JSON válido (o déjala vacía).");
        }
      }
      const payload = {
        proveedor: form.proveedor === "Otro" ? (form.proveedor_otro || "Otro") : form.proveedor,
        ambiente: form.ambiente,
        nit_emisor: form.nit_emisor || null,
        nombre_legal: form.nombre_legal || null,
        direccion: form.direccion || null,
        codigo_establecimiento: form.codigo_establecimiento || null,
        tipo_factura: form.tipo_factura,
        usuario_fel: form.usuario_fel || null,
        password_fel: form.password_fel || null,
        token: form.token || null,
        extra_config: extraParsed,
      };
      if (existing) {
        await sb.from("company_fel_config").update(token, existing.id, payload);
      } else {
        await sb.from("company_fel_config").insert(token, { ...payload, company_id: companyId, branch_id: branchId });
      }
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
      await onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeOverride() {
    if (!existing) return;
    if (!confirm("¿Quitar la configuración propia de esta sucursal? Volverá a usar la configuración general.")) return;
    setSaving(true);
    try {
      await sb.from("company_fel_config").remove(token, existing.id);
      await onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <ErrorBanner msg={error} />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 4 }}>
        <div style={{ flex: "1 1 200px" }}>
          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Proveedor</span>
            <select value={form.proveedor} onChange={set("proveedor")} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {FEL_PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        </div>
        <div style={{ flex: "1 1 160px" }}>
          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Ambiente</span>
            <select value={form.ambiente} onChange={set("ambiente")} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {AMBIENTE_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {form.proveedor === "Otro" && (
        <Field label="Nombre del proveedor" value={form.proveedor_otro} onChange={set("proveedor_otro")} placeholder="Nombre del certificador" />
      )}

      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Tipo de factura</span>
        <select value={form.tipo_factura} onChange={set("tipo_factura")} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
          {TIPO_FACTURA_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>

      <div style={{ height: 1, background: T.border, margin: "6px 0 18px" }} />

      <Field label="NIT emisor" value={form.nit_emisor} onChange={set("nit_emisor")} placeholder="12345678-9" />
      <Field label="Nombre legal / razón social" value={form.nombre_legal} onChange={set("nombre_legal")} placeholder="Taller El Motor, Sociedad Anónima" />
      <Field label="Dirección fiscal" value={form.direccion} onChange={set("direccion")} placeholder="Dirección completa" />
      <Field label="Código de establecimiento" value={form.codigo_establecimiento} onChange={set("codigo_establecimiento")} placeholder="1" />

      <div style={{ height: 1, background: T.border, margin: "6px 0 18px" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted }}>Credenciales de acceso</span>
        <button onClick={() => setShowSecrets((s) => !s)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
          {showSecrets ? <EyeOff size={14} /> : <Eye size={14} />} {showSecrets ? "Ocultar" : "Mostrar"}
        </button>
      </div>
      <Field label="Usuario FEL" value={form.usuario_fel} onChange={set("usuario_fel")} placeholder="usuario@certificador.com" />
      <Field label="Contraseña FEL" type={showSecrets ? "text" : "password"} value={form.password_fel} onChange={set("password_fel")} placeholder="••••••••" />
      <Field label="Token / API Key" type={showSecrets ? "text" : "password"} value={form.token} onChange={set("token")} placeholder="Token del certificador" />

      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>
          Configuración adicional (JSON, opcional)
        </span>
        <textarea
          value={form.extra_config}
          onChange={(e) => setForm({ ...form, extra_config: e.target.value })}
          rows={3}
          placeholder={'{ "llave": "..." }'}
          style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "'JetBrains Mono', monospace", resize: "vertical" }}
        />
        <span style={{ fontSize: 11, color: T.muted, marginTop: 4, display: "block" }}>
          Para campos que pida tu certificador y no encajen arriba (ej. "llave" de Infile).
        </span>
      </label>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <Button disabled={saving} onClick={save}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <><Save size={14} /> Guardar</>}
        </Button>
        {allowDelete && existing && (
          <Button variant="danger" disabled={saving} onClick={removeOverride}>Quitar override</Button>
        )}
        {savedFlash && <span style={{ fontSize: 12, color: T.success }}>Guardado ✓</span>}
      </div>
    </div>
  );
}

// =========================================================
// Shell principal (post-login)
// =========================================================
// =========================================================
// Pantalla de cuenta suspendida (falta de pago)
// =========================================================
function SuspendedScreen({ company, onLogout }) {
  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <Plate style={{ maxWidth: 440, padding: 28, textAlign: "center" }}>
        <Lock size={26} color={T.danger} style={{ marginBottom: 12 }} />
        <div style={{ ...display, fontSize: 19, fontWeight: 600, color: T.text, marginBottom: 8 }}>Cuenta suspendida</div>
        <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.6, marginBottom: 20 }}>
          El acceso de <b style={{ color: T.text }}>{company?.name}</b> está suspendido por falta de pago.
          Contacta al administrador de la plataforma para regularizar tu suscripción.
        </div>
        <Button variant="ghost" onClick={onLogout}><LogOut size={14} /> Cerrar sesión</Button>
      </Plate>
    </div>
  );
}

// =========================================================
// Módulo: Panel de plataforma (solo tú — is_platform_admin)
// Cobro por sucursal, manual. No es visible para los talleres.
// =========================================================
function addOneMonth(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr); target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function DueBadge({ periodEnd }) {
  const days = daysUntil(periodEnd);
  if (days === null) return <span style={{ fontSize: 12, color: T.muted }}>Sin ciclo definido</span>;
  if (days < 0) return <span style={{ fontSize: 12, color: T.danger, fontWeight: 600 }}>Vencido hace {Math.abs(days)}d</span>;
  if (days <= 5) return <span style={{ fontSize: 12, color: T.accent, fontWeight: 600 }}>Vence en {days}d</span>;
  return <span style={{ fontSize: 12, color: T.success }}>Vence en {days}d</span>;
}

const SUB_STATUS_LABELS = { activo: "Activo", moroso: "Moroso", suspendido: "Suspendido" };
const SUB_STATUS_COLORS = { activo: T.success, moroso: T.accent, suspendido: T.danger };
const PAYMENT_METHODS_SUB = ["Transferencia", "Depósito", "Efectivo", "Otro"];

function PlatformPanelView({ token }) {
  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [subs, setSubs] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [comp, br, sub, pay] = await Promise.all([
        sb.from("companies").select(token, "*", `&order=name`),
        sb.from("branches").select(token, "id,company_id", ``),
        sb.from("subscriptions").select(token, "*", ``),
        sb.from("subscription_payments").select(token, "*", `&order=created_at.desc`),
      ]);
      setCompanies(comp || []);
      setBranches(br || []);
      setSubs(sub || []);
      setPayments(pay || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const branchCount = (companyId) => branches.filter((b) => b.company_id === companyId).length;
  const subOf = (companyId) => subs.find((s) => s.company_id === companyId);
  const lastPaymentOf = (companyId) => payments.find((p) => p.company_id === companyId);

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  if (selectedCompany) {
    return (
      <PlatformCompanyDetail
        token={token}
        company={selectedCompany}
        branchCount={branchCount(selectedCompany.id)}
        subscription={subOf(selectedCompany.id)}
        payments={payments.filter((p) => p.company_id === selectedCompany.id)}
        onBack={() => setSelectedCompanyId(null)}
        onChanged={load}
      />
    );
  }

  const totalMensual = companies.reduce((sum, c) => {
    const s = subOf(c.id);
    if (!s) return sum;
    return sum + Number(s.branch_price || 0) * branchCount(c.id);
  }, 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <Crown size={20} color={T.accent} />
        <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text }}>Panel de plataforma</div>
      </div>
      <div style={{ fontSize: 13, color: T.muted, marginBottom: 18 }}>
        {companies.length} empresa(s) · Ingreso mensual esperado: <span style={{ color: T.accent, ...mono }}>Q{totalMensual.toFixed(2)}</span>
      </div>

      <ErrorBanner msg={error} />

      <Plate style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>Cargando…</div>
        ) : companies.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: T.muted }}>No hay empresas registradas todavía.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Empresa", "Sucursales", "Q/sucursal", "Total mensual", "Estado", "Vencimiento", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => {
                  const s = subOf(c.id);
                  const bc = branchCount(c.id);
                  const price = Number(s?.branch_price || 0);
                  return (
                    <tr key={c.id} onClick={() => setSelectedCompanyId(c.id)} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px", color: T.text, fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, ...mono }}>{bc}</td>
                      <td style={{ padding: "12px 16px", color: T.muted, ...mono }}>Q{price.toFixed(2)}</td>
                      <td style={{ padding: "12px 16px", color: T.accent, ...mono, fontWeight: 600 }}>Q{(price * bc).toFixed(2)}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: SUB_STATUS_COLORS[s?.status || "activo"] }}>
                          {SUB_STATUS_LABELS[s?.status || "activo"]}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <DueBadge periodEnd={s?.period_end} />
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right", color: T.muted }}>→</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Plate>
    </div>
  );
}

function PlatformCompanyDetail({ token, company, branchCount, subscription, payments, onBack, onChanged }) {
  const [branchPrice, setBranchPrice] = useState(subscription?.branch_price ?? 0);
  const [status, setStatus] = useState(subscription?.status || "activo");
  const [notes, setNotes] = useState(subscription?.notes || "");
  const [periodEnd, setPeriodEnd] = useState(subscription?.period_end || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS_SUB[0]);
  const [payReference, setPayReference] = useState("");
  const [payPeriod, setPayPeriod] = useState("");

  const monthlyTotal = Number(branchPrice || 0) * branchCount;

  async function saveSubscription() {
    setError("");
    setSaving(true);
    try {
      const payload = { branch_price: Number(branchPrice) || 0, status, notes: notes || null, period_end: periodEnd || null };
      if (subscription) {
        await sb.from("subscriptions").update(token, subscription.id, payload);
      } else {
        await sb.from("subscriptions").insert(token, { ...payload, company_id: company.id, period_start: new Date().toISOString().slice(0, 10) });
      }
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
      await onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function logPayment() {
    setError("");
    try {
      if (!payAmount || Number(payAmount) <= 0) throw new Error("Ingresa un monto válido.");
      setSaving(true);
      await sb.from("subscription_payments").insert(token, {
        company_id: company.id,
        amount: Number(payAmount),
        method: payMethod,
        reference: payReference || null,
        period_label: payPeriod || null,
      });

      // Extiende el ciclo: si todavía no vencía, suma un mes desde donde
      // vencía antes (no le "regala" días); si ya venció o no había ciclo,
      // arranca un mes nuevo desde hoy.
      const base = periodEnd && daysUntil(periodEnd) >= 0 ? periodEnd : new Date().toISOString().slice(0, 10);
      const newPeriodEnd = addOneMonth(base);
      const newStatus = status === "suspendido" ? status : "activo"; // un pago no reactiva una suspensión manual

      if (subscription) {
        await sb.from("subscriptions").update(token, subscription.id, {
          period_end: newPeriodEnd,
          period_start: subscription.period_start || new Date().toISOString().slice(0, 10),
          status: newStatus,
        });
      } else {
        await sb.from("subscriptions").insert(token, {
          company_id: company.id,
          branch_price: Number(branchPrice) || 0,
          period_start: new Date().toISOString().slice(0, 10),
          period_end: newPeriodEnd,
          status: newStatus,
        });
      }
      setPeriodEnd(newPeriodEnd);
      setStatus(newStatus);

      setPayAmount(""); setPayReference(""); setPayPeriod("");
      await onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 620 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Volver al panel
      </button>

      <div style={{ ...display, fontSize: 22, fontWeight: 600, color: T.text, marginBottom: 4 }}>{company.name}</div>
      <div style={{ fontSize: 13, color: T.muted, marginBottom: 18 }}>NIT {company.nit || "N/D"} · {branchCount} sucursal(es)</div>

      <ErrorBanner msg={error} />

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Suscripción</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Precio por sucursal (Q/mes)" type="number" value={branchPrice} onChange={(e) => setBranchPrice(e.target.value)} />
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Estado</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {Object.entries(SUB_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 14px", margin: "14px 0", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14 }}>
          <span style={{ color: T.muted }}>Total mensual ({branchCount} sucursal{branchCount !== 1 ? "es" : ""})</span>
          <span style={{ color: T.accent, ...mono, fontWeight: 700 }}>Q{monthlyTotal.toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", marginBottom: 4 }}>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Vence el" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
          </div>
          <div style={{ marginBottom: 14 }}><DueBadge periodEnd={periodEnd} /></div>
        </div>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Notas internas</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" }}
          />
        </label>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Button disabled={saving} onClick={saveSubscription}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <><Save size={14} /> Guardar</>}
          </Button>
          {savedFlash && <span style={{ fontSize: 12, color: T.success }}>Guardado ✓</span>}
        </div>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Registrar pago recibido</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 120px" }}>
            <Field label="Monto (Q)" type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder={monthlyTotal.toFixed(2)} />
          </div>
          <div style={{ flex: "1 1 140px" }}>
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.muted, marginBottom: 6 }}>Método</span>
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: "10px 12px", color: T.text, fontSize: 14 }}>
              {PAYMENT_METHODS_SUB.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ flex: "1 1 140px" }}>
            <Field label="Período (ej. Julio 2026)" value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} />
          </div>
        </div>
        <Field label="Referencia / No. de boleta (opcional)" value={payReference} onChange={(e) => setPayReference(e.target.value)} />
        <Button disabled={saving} onClick={logPayment}><CircleDollarSign size={14} /> Registrar pago</Button>
      </Plate>

      <Plate style={{ padding: 20, marginBottom: 40 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Historial de pagos</div>
        {payments.length === 0 ? (
          <div style={{ fontSize: 13, color: T.muted }}>Todavía no hay pagos registrados.</div>
        ) : (
          payments.map((p) => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.border}`, fontSize: 13 }}>
              <div>
                <div style={{ color: T.text }}>{p.period_label || "Sin período"} · {p.method}</div>
                <div style={{ color: T.muted, fontSize: 11 }}>{new Date(p.created_at).toLocaleDateString("es-GT")}{p.reference ? ` · Ref. ${p.reference}` : ""}</div>
              </div>
              <div style={{ color: T.accent, ...mono, fontWeight: 600 }}>Q{Number(p.amount).toFixed(2)}</div>
            </div>
          ))
        )}
      </Plate>
    </div>
  );
}

function AppShell({ session, setSession, onLogout }) {
  const [view, setView] = useState("clientes");
  const [branches, setBranches] = useState(session.branches);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isAdmin = session.profile.role === "admin";
  const isPlatformAdmin = !!session.profile.is_platform_admin;
  const isMobile = useIsMobile();

  const nav = [
    { id: "clientes", label: "Clientes", icon: Users, ready: true },
    { id: "vehiculos", label: "Vehículos", icon: Car, ready: true },
    { id: "mecanicos", label: "Mecánicos", icon: UserCog, ready: true },
    ...(isAdmin ? [{ id: "sucursales", label: "Sucursales", icon: Building2, ready: true }] : []),
    ...(isAdmin ? [{ id: "fel-config", label: "Configuración FEL", icon: Settings, ready: true }] : []),
    { id: "revision", label: "Revisión rápida", icon: Wrench, ready: false },
    { id: "recepcion", label: "Recepción vehículo", icon: ClipboardCheck, ready: true },
    { id: "taller", label: "En taller", icon: ClipboardList, ready: true },
    { id: "checkout", label: "Checkout", icon: ExitIcon, ready: true },
    { id: "recibo", label: "Recibo de anticipo", icon: Receipt, ready: true },
    { id: "caja", label: "Caja / FEL", icon: Wrench, ready: false },
    ...(isPlatformAdmin ? [{ id: "platform", label: "Panel de plataforma", icon: Crown, ready: true }] : []),
  ];

  function goTo(id) {
    setView(id);
    setDrawerOpen(false);
  }

  const sidebarContent = (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
        <Wrench size={18} color={T.accent} />
        <span style={{ ...display, fontSize: 16, fontWeight: 700, color: T.text }}>
          MECANIC<span style={{ color: T.accent }}>OS</span>
        </span>
        {isMobile && (
          <button onClick={() => setDrawerOpen(false)} style={{ marginLeft: "auto", background: "none", border: "none", color: T.muted, cursor: "pointer" }}>
            <X size={20} />
          </button>
        )}
      </div>

      <Plate style={{ padding: 14, marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 2 }}>{session.company.name}</div>
        <div style={{ fontSize: 11, color: T.muted, ...mono }}>NIT {session.company.nit || "N/D"}</div>
        {branches.length > 1 ? (
          <select
            value={session.profile.branch_id}
            onChange={(e) => setSession((s) => ({ ...s, profile: { ...s.profile, branch_id: e.target.value } }))}
            style={{ marginTop: 10, width: "100%", background: T.bg, border: `1px solid ${T.border}`, color: T.text, borderRadius: 4, padding: "6px 8px", fontSize: 12 }}
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        ) : (
          <div style={{ marginTop: 8, fontSize: 12, color: T.accent }}>{branches[0]?.name}</div>
        )}
      </Plate>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {nav.map((n) => (
          <button
            key={n.id}
            disabled={!n.ready}
            onClick={() => n.ready && goTo(n.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 12px",
              borderRadius: 4,
              border: "none",
              textAlign: "left",
              cursor: n.ready ? "pointer" : "default",
              background: view === n.id ? T.panel : "transparent",
              color: n.ready ? (view === n.id ? T.text : T.muted) : "#4A4E56",
              fontSize: 13,
            }}
          >
            <n.icon size={15} />
            {n.label}
            {!n.ready && <span style={{ marginLeft: "auto", fontSize: 9, letterSpacing: "0.05em", textTransform: "uppercase" }}>Pronto</span>}
          </button>
        ))}
      </nav>

      <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14, marginTop: 14 }}>
        <div style={{ fontSize: 12, color: T.text, marginBottom: 2 }}>{session.profile.full_name}</div>
        <div style={{ fontSize: 11, color: T.muted, textTransform: "capitalize", marginBottom: 10 }}>{session.profile.role}</div>
        <Button variant="ghost" style={{ width: "100%", justifyContent: "center" }} onClick={onLogout}>
          <LogOut size={14} /> Salir
        </Button>
      </div>
    </>
  );

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", flexDirection: isMobile ? "column" : "row" }}>
      {isMobile ? (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Wrench size={17} color={T.accent} />
              <span style={{ ...display, fontSize: 15, fontWeight: 700, color: T.text }}>
                MECANIC<span style={{ color: T.accent }}>OS</span>
              </span>
            </div>
            <button onClick={() => setDrawerOpen(true)} style={{ background: "none", border: "none", color: T.text, cursor: "pointer" }}>
              <Menu size={22} />
            </button>
          </div>

          {drawerOpen && (
            <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex" }}>
              <div
                onClick={() => setDrawerOpen(false)}
                style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)" }}
              />
              <aside
                style={{
                  position: "relative",
                  width: "80%",
                  maxWidth: 280,
                  background: T.bg,
                  borderRight: `1px solid ${T.border}`,
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  overflowY: "auto",
                  boxSizing: "border-box",
                }}
              >
                {sidebarContent}
              </aside>
            </div>
          )}
        </>
      ) : (
        <aside style={{ width: 230, borderRight: `1px solid ${T.border}`, padding: 20, display: "flex", flexDirection: "column" }}>
          {sidebarContent}
        </aside>
      )}

      <main style={{ flex: 1, padding: isMobile ? 16 : 28, maxWidth: 1100, boxSizing: "border-box", width: "100%" }}>
        {view === "clientes" && <ClientesView token={session.token} companyId={session.company.id} />}
        {view === "vehiculos" && <VehiculosView token={session.token} companyId={session.company.id} />}
        {view === "mecanicos" && <MecanicosView token={session.token} companyId={session.company.id} branchId={session.profile.branch_id} />}
        {view === "recepcion" && <RecepcionView token={session.token} companyId={session.company.id} branchId={session.profile.branch_id} />}
        {view === "taller" && <TallerView token={session.token} companyId={session.company.id} />}
        {view === "checkout" && <CheckoutView token={session.token} companyId={session.company.id} />}
        {view === "recibo" && <ReciboView token={session.token} companyId={session.company.id} />}
        {view === "fel-config" && isAdmin && <FelConfigView token={session.token} companyId={session.company.id} branches={branches} />}
        {view === "platform" && isPlatformAdmin && <PlatformPanelView token={session.token} />}
        {view === "sucursales" && (
          <SucursalesView
            token={session.token}
            companyId={session.company.id}
            branches={branches}
            onBranchesChange={setBranches}
          />
        )}
      </main>
    </div>
  );
}

// =========================================================
// Root
// =========================================================
// =========================================================
// Onboarding — cuando alguien entra con Google por primera vez
// y todavía no tiene empresa/perfil creado
// =========================================================
function OnboardingScreen({ token, user, onComplete, onCancel }) {
  const [form, setForm] = useState({ companyName: "", companyNit: "", companyPhone: "", fullName: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function complete() {
    setError("");
    if (!form.companyName || !form.fullName) {
      setError("Completa el nombre de la empresa y tu nombre.");
      return;
    }
    setLoading(true);
    try {
      const [{ company_id, branch_id }] = await sb.rpc(token, "onboard_company", {
        p_company_name: form.companyName,
        p_company_nit: form.companyNit || null,
        p_company_phone: form.companyPhone || null,
        p_full_name: form.fullName,
        p_user_phone: form.phone || null,
      });
      const result = await fetchFullSession(token, user);
      onComplete(result.needsOnboarding ? { token, user, company: { id: company_id, name: form.companyName }, branches: [{ id: branch_id, name: "Sucursal Principal" }] } : result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 24 }}>
          <Wrench size={22} color={T.accent} />
          <span style={{ ...display, fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: "0.02em" }}>
            MECANIC<span style={{ color: T.accent }}>OS</span>
          </span>
        </div>
        <Plate style={{ padding: 28 }}>
          <div style={{ fontSize: 15, color: T.text, marginBottom: 4 }}>Ya casi — falta tu taller</div>
          <div style={{ fontSize: 12, color: T.muted, marginBottom: 18 }}>
            Conectado como {user.email}. Completa estos datos para crear tu empresa.
          </div>
          <ErrorBanner msg={error} />
          <Field label="Nombre del taller" value={form.companyName} onChange={set("companyName")} placeholder="Taller El Motor S.A." />
          <Field label="NIT" value={form.companyNit} onChange={set("companyNit")} placeholder="12345678-9" />
          <Field label="Teléfono del taller" value={form.companyPhone} onChange={set("companyPhone")} placeholder="5555-5555" />
          <Field label="Tu nombre" value={form.fullName} onChange={set("fullName")} placeholder="Jonathan Pérez" />
          <Field label="Tu teléfono" value={form.phone} onChange={set("phone")} placeholder="5555-5555" />
          <Button variant="primary" style={{ width: "100%", justifyContent: "center", marginTop: 6 }} disabled={loading} onClick={complete}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Crear empresa y cuenta"}
          </Button>
          <button onClick={onCancel} style={{ width: "100%", textAlign: "center", background: "none", border: "none", color: T.muted, fontSize: 12, marginTop: 14, cursor: "pointer" }}>
            Cancelar y cerrar sesión
          </button>
        </Plate>
      </div>
    </div>
  );
}

function MissingConfigScreen() {
  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <Plate style={{ maxWidth: 460, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <AlertTriangle size={20} color={T.danger} />
          <span style={{ ...display, fontSize: 18, fontWeight: 600, color: T.text }}>Faltan variables de entorno</span>
        </div>
        <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.6, marginBottom: 14 }}>
          La app necesita <code style={{ ...mono, color: T.accent }}>VITE_SUPABASE_URL</code> y{" "}
          <code style={{ ...mono, color: T.accent }}>VITE_SUPABASE_ANON_KEY</code> para conectarse a Supabase.
        </div>
        <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.6 }}>
          Local: crea un archivo <code style={{ ...mono }}>.env</code> en la raíz del proyecto (mira{" "}
          <code style={{ ...mono }}>.env.example</code>).<br />
          Vercel/Netlify: agrégalas en Settings → Environment Variables y vuelve a desplegar.
        </div>
      </Plate>
    </div>
  );
}

function useOnlineStatus() {
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);
  return online;
}

function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: T.danger, color: "#fff", textAlign: "center",
      padding: "8px 12px", fontSize: 13, fontWeight: 600,
    }}>
      Sin conexión — los cambios no se pueden guardar hasta que vuelva el internet.
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Loader2 size={24} className="animate-spin" color={T.accent} />
    </div>
  );
}

export default function App() {
  useIndustrialFonts();
  const [session, setSessionState] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [pendingOnboarding, setPendingOnboarding] = useState(null); // { token, user } cuando falta crear empresa

  useEffect(() => {
    if (MISSING_CONFIG) { setCheckingSession(false); return; }

    (async () => {
      const supaSession = await sb.auth.getSession();
      if (supaSession) {
        const result = await fetchFullSession(supaSession.access_token, supaSession.user);
        if (result.needsOnboarding) setPendingOnboarding({ token: supaSession.access_token, user: supaSession.user });
        else setSessionState(result);
      }
      setCheckingSession(false);
    })();

    const { data: listener } = sb.auth.onAuthStateChange((event, supaSession) => {
      if (event === "TOKEN_REFRESHED" && supaSession) {
        setSessionState((s) => (s ? { ...s, token: supaSession.access_token } : s));
      }
      if (event === "SIGNED_OUT") {
        setSessionState(null);
        setPendingOnboarding(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  function handleAuthed(result) {
    setPendingOnboarding(null);
    setSessionState(result);
  }

  function handleLogout() {
    sb.auth.signOut();
    setSessionState(null);
  }

  if (MISSING_CONFIG) return <MissingConfigScreen />;

  let content;
  if (checkingSession) {
    content = <LoadingScreen />;
  } else if (pendingOnboarding) {
    content = (
      <OnboardingScreen
        token={pendingOnboarding.token}
        user={pendingOnboarding.user}
        onComplete={handleAuthed}
        onCancel={() => { sb.auth.signOut(); setPendingOnboarding(null); }}
      />
    );
  } else if (session) {
    const suspended = session.subscription?.status === "suspendido" && !session.profile.is_platform_admin;
    content = suspended
      ? <SuspendedScreen company={session.company} onLogout={handleLogout} />
      : <AppShell session={session} setSession={setSessionState} onLogout={handleLogout} />;
  } else {
    content = <AuthScreen onAuthed={handleAuthed} />;
  }

  return (
    <>
      <OfflineBanner />
      {content}
    </>
  );
}
