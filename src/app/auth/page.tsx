"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Mail, Lock, User, Phone, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    phoneNumber: "",
  });

  function updateField(key: string, value: string) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setSuccess("Pendaftaran berhasil! Silakan login.");
        setMode("login");
      } else {
        const res = await fetch("/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        // Store token in localStorage for API calls
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        router.push("/reports");
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 justify-center mb-10 no-underline">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}
          >
            <Search size={24} color="white" />
          </div>
          <span className="text-2xl font-bold gradient-text">HilangTemu</span>
        </Link>

        {/* Card */}
        <div className="glass-card p-8">
          {/* Tab */}
          <div className="flex rounded-xl overflow-hidden mb-8" style={{ background: "var(--surface)" }}>
            <button
              onClick={() => { setMode("login"); setError(""); setSuccess(""); }}
              className={`flex-1 py-3 text-sm font-bold transition-all ${mode === "login"
                ? "text-white"
                : "text-text-muted hover:text-foreground"
                }`}
              style={{
                background: mode === "login" ? "linear-gradient(135deg, #6366f1, #818cf8)" : "transparent",
                border: "none",
                cursor: "pointer",
                borderRadius: mode === "login" ? "12px" : "0",
              }}
            >
              Masuk
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); setSuccess(""); }}
              className={`flex-1 py-3 text-sm font-bold transition-all ${mode === "register"
                ? "text-white"
                : "text-text-muted hover:text-foreground"
                }`}
              style={{
                background: mode === "register" ? "linear-gradient(135deg, #6366f1, #818cf8)" : "transparent",
                border: "none",
                cursor: "pointer",
                borderRadius: mode === "register" ? "12px" : "0",
              }}
            >
              Daftar
            </button>
          </div>

          <h2 className="text-2xl font-bold mb-2">
            {mode === "login" ? "Selamat Datang Kembali" : "Buat Akun Baru"}
          </h2>
          <p className="text-text-muted text-sm mb-8">
            {mode === "login"
              ? "Masuk untuk melihat status laporan dan klaim Anda."
              : "Daftar untuk mulai melaporkan barang hilang atau temuan."}
          </p>

          {error && (
            <div className="mb-6 p-3 rounded-lg text-sm font-medium" style={{ background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)" }}>
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-3 rounded-lg text-sm font-medium" style={{ background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)" }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <>
                <div>
                  <label htmlFor="fullName">Nama Lengkap</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      id="fullName"
                      type="text"
                      placeholder="Budi Santoso"
                      value={formData.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      className="input-field"
                      style={{ paddingLeft: "44px" }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phoneNumber">Nomor WhatsApp</label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      id="phoneNumber"
                      type="tel"
                      placeholder="081234567890"
                      value={formData.phoneNumber}
                      onChange={(e) => updateField("phoneNumber", e.target.value)}
                      className="input-field"
                      style={{ paddingLeft: "44px" }}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="email">Alamat Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="email"
                  type="email"
                  placeholder="email@contoh.com"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: "44px" }}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password">Kata Sandi</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: "44px", paddingRight: "44px" }}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground"
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar Sekarang"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Demo accounts info */}
          <div className="mt-8 p-4 rounded-xl" style={{ background: "var(--surface)" }}>
            <p className="text-xs font-semibold text-text-muted mb-2">🔑 Akun Demo:</p>
            <div className="space-y-1 text-xs text-text-muted">
              <p><strong className="text-foreground">Owner:</strong> budi@example.com / password123</p>
              <p><strong className="text-foreground">Finder:</strong> rina@example.com / password123</p>
              <p><strong className="text-foreground">Admin:</strong> admin@hilangtemu.com / admin123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
