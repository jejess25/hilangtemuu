"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, LogOut, Shield } from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        setCurrentUser(JSON.parse(userData));
      } catch (err) {
        console.error("Failed to parse user data from localStorage:", err);
      }
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    router.push("/auth");
  }

  return (
    <nav
      className="glass-card-sm sticky top-0 z-50 border-b border-border"
      style={{
        borderRadius: 0,
        backdropFilter: "blur(20px)",
        background: "rgba(10, 11, 20, 0.85)",
        borderColor: "var(--border-color)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}
          >
            <Search size={20} color="white" />
          </div>
          <span className="text-xl font-bold gradient-text">HilangTemu</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link href="/reports" className="btn-secondary btn-sm no-underline" style={{ fontSize: "0.85rem" }}>
            Cari Barang
          </Link>
          {currentUser ? (
            <>
              <Link href="/reports/new" className="btn-primary btn-sm no-underline" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "6px" }}>
                <Plus size={16} />
                Lapor Baru
              </Link>
              {currentUser.role === "ADMIN" && (
                <Link href="/admin" className="btn-secondary btn-sm no-underline" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Shield size={16} />
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="btn-danger btn-sm"
                style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "6px" }}
              >
                <LogOut size={16} />
                Keluar
              </button>
            </>
          ) : (
            <Link href="/auth" className="btn-primary btn-sm no-underline" style={{ fontSize: "0.85rem" }}>
              Masuk / Daftar
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
