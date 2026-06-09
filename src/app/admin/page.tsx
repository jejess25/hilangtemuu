"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Users,
  FileText,
  Shield,
  Zap,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  Search,
  MapPin,
  Loader2,
  LogOut,
} from "lucide-react";

interface Stats {
  totalUsers: number;
  totalReports: number;
  openReports: number;
  matchedReports: number;
  resolvedReports: number;
  totalClaims: number;
  pendingClaims: number;
  totalMatches: number;
}

interface RecentReport {
  id: string;
  type: string;
  title: string;
  status: string;
  location: string;
  createdAt: string;
  reporter: { fullName: string; email: string };
}

interface RecentClaim {
  id: string;
  status: string;
  verificationAnswer: string;
  createdAt: string;
  claimer: { fullName: string; email: string };
  reportFound: { title: string };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);
  const [recentClaims, setRecentClaims] = useState<RecentClaim[]>([]);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<"reports" | "claims">("reports");

  useEffect(() => {
    fetchAdminData();
  }, []);

  function getAuthHeaders() {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async function fetchAdminData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/admin/stats", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        if (res.status === 401) {
          setError("Anda harus login sebagai admin untuk mengakses halaman ini.");
          return;
        }
        throw new Error("Gagal memuat data.");
      }
      const data = await res.json();
      setStats(data.stats);
      setRecentReports(data.recentReports || []);
      setRecentClaims(data.recentClaims || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth");
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--background)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <Loader2
          size={40}
          style={{ animation: "spin 1s linear infinite", color: "var(--primary)" }}
        />
        <p style={{ color: "var(--text-muted)" }}>Memuat dashboard admin...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--background)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <AlertTriangle size={48} style={{ color: "var(--warning)" }} />
        <h2 style={{ color: "var(--foreground)" }}>Akses Ditolak</h2>
        <p style={{ color: "var(--text-muted)", textAlign: "center", maxWidth: 400 }}>
          {error}
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <Link
            href="/auth"
            className="btn-primary"
            style={{ textDecoration: "none" }}
          >
            Login sebagai Admin
          </Link>
          <Link
            href="/"
            className="btn-secondary"
            style={{ textDecoration: "none" }}
          >
            Kembali
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Pengguna",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "#6366f1",
      gradient: "linear-gradient(135deg, #6366f1, #818cf8)",
    },
    {
      label: "Total Laporan",
      value: stats?.totalReports || 0,
      icon: FileText,
      color: "#22d3ee",
      gradient: "linear-gradient(135deg, #06b6d4, #22d3ee)",
    },
    {
      label: "Laporan Aktif",
      value: stats?.openReports || 0,
      icon: Eye,
      color: "#fbbf24",
      gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
    },
    {
      label: "Tercocokkan",
      value: stats?.matchedReports || 0,
      icon: Zap,
      color: "#818cf8",
      gradient: "linear-gradient(135deg, #6366f1, #a78bfa)",
    },
    {
      label: "Diselesaikan",
      value: stats?.resolvedReports || 0,
      icon: CheckCircle2,
      color: "#34d399",
      gradient: "linear-gradient(135deg, #10b981, #34d399)",
    },
    {
      label: "Total Klaim",
      value: stats?.totalClaims || 0,
      icon: Shield,
      color: "#f472b6",
      gradient: "linear-gradient(135deg, #ec4899, #f472b6)",
    },
    {
      label: "Klaim Pending",
      value: stats?.pendingClaims || 0,
      icon: Clock,
      color: "#fb923c",
      gradient: "linear-gradient(135deg, #f97316, #fb923c)",
    },
    {
      label: "Total Match",
      value: stats?.totalMatches || 0,
      icon: TrendingUp,
      color: "#a78bfa",
      gradient: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
    },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />

      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(20px)",
          background: "rgba(10, 11, 20, 0.85)",
          borderBottom: "1px solid var(--border-color)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link
              href="/"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                textDecoration: "none",
                color: "var(--foreground)",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                🔍
              </div>
              <span className="gradient-text" style={{ fontWeight: 700 }}>
                HilangTemu
              </span>
            </Link>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                background: "rgba(99, 102, 241, 0.15)",
                color: "var(--primary)",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Admin
            </span>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button
              className="btn-secondary btn-sm"
              onClick={fetchAdminData}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
            <button
              className="btn-danger btn-sm"
              onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "32px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Dashboard Title */}
        <div className="animate-fade-in-up" style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            <span className="gradient-text">Dashboard Admin</span>
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Pantau dan kelola seluruh aktivitas platform HilangTemu.
          </p>
        </div>

        {/* Stats Grid */}
        <div
          className="stagger"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 16,
            marginBottom: 32,
          }}
        >
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="glass-card-sm animate-fade-in-up"
                style={{
                  padding: 20,
                  transition: "all 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.transform =
                    "translateY(-4px)";
                  (e.currentTarget as HTMLElement).style.borderColor =
                    card.color;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.transform =
                    "translateY(0)";
                  (e.currentTarget as HTMLElement).style.borderColor =
                    "var(--glass-border)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: `${card.color}20`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} style={{ color: card.color }} />
                  </div>
                </div>
                <p
                  style={{
                    fontSize: "2rem",
                    fontWeight: 800,
                    margin: 0,
                    background: card.gradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {card.value}
                </p>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                    margin: "4px 0 0",
                    fontWeight: 600,
                  }}
                >
                  {card.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tab Switch */}
        <div
          style={{
            display: "flex",
            gap: 4,
            marginBottom: 20,
            background: "var(--surface)",
            borderRadius: 12,
            padding: 4,
          }}
        >
          <button
            onClick={() => setActiveView("reports")}
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: 8,
              border: "none",
              background:
                activeView === "reports" ? "var(--primary)" : "transparent",
              color:
                activeView === "reports" ? "white" : "var(--text-muted)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              transition: "all 0.2s ease",
            }}
          >
            <FileText size={16} />
            Laporan Terbaru ({recentReports.length})
          </button>
          <button
            onClick={() => setActiveView("claims")}
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: 8,
              border: "none",
              background:
                activeView === "claims" ? "var(--primary)" : "transparent",
              color:
                activeView === "claims" ? "white" : "var(--text-muted)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              transition: "all 0.2s ease",
            }}
          >
            <Shield size={16} />
            Klaim Terbaru ({recentClaims.length})
          </button>
        </div>

        {/* Reports Table */}
        {activeView === "reports" && (
          <div
            className="glass-card animate-fade-in"
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                overflowX: "auto",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.9rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--border-color)",
                      textAlign: "left",
                    }}
                  >
                    {["Tipe", "Judul", "Pelapor", "Lokasi", "Status", "Tanggal", ""].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: "14px 16px",
                            fontWeight: 700,
                            color: "var(--text-muted)",
                            fontSize: "0.75rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((report) => (
                    <tr
                      key={report.id}
                      style={{
                        borderBottom: "1px solid var(--border-color)",
                        transition: "background 0.2s ease",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background =
                          "rgba(99, 102, 241, 0.05)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background =
                          "transparent";
                      }}
                      onClick={() => router.push(`/reports/${report.id}`)}
                    >
                      <td style={{ padding: "12px 16px" }}>
                        <span
                          className={
                            report.type === "LOST"
                              ? "badge badge-lost"
                              : "badge badge-found"
                          }
                        >
                          {report.type === "LOST" ? "Hilang" : "Temuan"}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontWeight: 600,
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {report.title}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                        }}
                      >
                        {report.reporter.fullName}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                          maxWidth: 150,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {report.location}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span
                          className={`badge badge-${report.status.toLowerCase()}`}
                        >
                          {report.status}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                          fontSize: "0.8rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDate(report.createdAt)}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <ChevronRight
                          size={16}
                          style={{ color: "var(--text-muted)" }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {recentReports.length === 0 && (
              <div
                style={{
                  padding: 40,
                  textAlign: "center",
                  color: "var(--text-muted)",
                }}
              >
                Tidak ada laporan.
              </div>
            )}
          </div>
        )}

        {/* Claims Table */}
        {activeView === "claims" && (
          <div
            className="glass-card animate-fade-in"
            style={{ overflow: "hidden" }}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.9rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--border-color)",
                      textAlign: "left",
                    }}
                  >
                    {["Pengklaim", "Barang", "Jawaban", "Status", "Tanggal"].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: "14px 16px",
                            fontWeight: 700,
                            color: "var(--text-muted)",
                            fontSize: "0.75rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {recentClaims.map((claim) => (
                    <tr
                      key={claim.id}
                      style={{
                        borderBottom: "1px solid var(--border-color)",
                        transition: "background 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background =
                          "rgba(99, 102, 241, 0.05)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background =
                          "transparent";
                      }}
                    >
                      <td
                        style={{
                          padding: "12px 16px",
                          fontWeight: 600,
                        }}
                      >
                        <div>
                          <p style={{ margin: 0 }}>
                            {claim.claimer.fullName}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.75rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {claim.claimer.email}
                          </p>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {claim.reportFound.title}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {claim.verificationAnswer}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span
                          className={`badge badge-${claim.status.toLowerCase()}`}
                        >
                          {claim.status}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          color: "var(--text-muted)",
                          fontSize: "0.8rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDate(claim.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {recentClaims.length === 0 && (
              <div
                style={{
                  padding: 40,
                  textAlign: "center",
                  color: "var(--text-muted)",
                }}
              >
                Tidak ada klaim.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
