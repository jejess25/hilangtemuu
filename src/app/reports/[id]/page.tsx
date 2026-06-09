"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Phone,
  Mail,
  Shield,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  HelpCircle,
  MessageCircle,
  FileText,
  Smartphone,
  Key,
  Briefcase,
  Package,
  Loader2,
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  Zap,
  Eye,
} from "lucide-react";

const CATEGORIES: Record<string, { label: string; icon: any; color: string }> = {
  electronics: { label: "Elektronik", icon: Smartphone, color: "#6366f1" },
  wallets: { label: "Dompet & Kartu", icon: Briefcase, color: "#22d3ee" },
  keys: { label: "Kunci", icon: Key, color: "#f472b6" },
  documents: { label: "Dokumen", icon: FileText, color: "#fbbf24" },
  others: { label: "Lainnya", icon: Package, color: "#34d399" },
};

interface ReportDetail {
  id: string;
  type: string;
  title: string;
  description: string;
  location: string;
  dateEvent: string;
  status: string;
  categoryId: string;
  photoUrls: string[];
  verificationQuestion: string | null;
  createdAt: string;
  reporter: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
  };
}

interface Claim {
  id: string;
  claimerId: string;
  status: string;
  verificationAnswer: string;
  createdAt: string;
  claimer: {
    fullName: string;
    email: string;
    phoneNumber: string;
  };
  reportFound?: any;
  reportLost?: any;
}

interface ChatMessage {
  id: string;
  text: string;
  sentAt: string;
  sender: {
    id: string;
    fullName: string;
  };
}

export default function ReportDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [report, setReport] = useState<ReportDetail | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Claim form state
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimAnswer, setClaimAnswer] = useState("");
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimSuccess, setClaimSuccess] = useState("");

  // Chat state
  const [activeClaim, setActiveClaim] = useState<Claim | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Matches
  const [matches, setMatches] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<"detail" | "claims" | "matches">("detail");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) setCurrentUser(JSON.parse(userData));
    fetchReport();
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  function getAuthHeaders() {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async function fetchReport() {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/reports/${id}`);
      const data = await res.json();
      if (res.ok) {
        setReport(data);
        fetchClaims();
        fetchMatches();
      }
    } catch (err) {
      console.error("Failed to fetch report:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchClaims() {
    try {
      const res = await fetch(`/api/v1/claims?type=incoming`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      const relevant = (data.claims || []).filter(
        (c: Claim) =>
          c.reportFound?.id === id || c.reportLost?.id === id
      );
      setClaims(relevant);
    } catch (err) {
      // User might not be logged in, that's ok
    }
  }

  async function fetchMatches() {
    try {
      const res = await fetch(`/api/v1/reports/${id}/matches`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setMatches(data.potentialMatches || []);
    } catch (err) {
      // ignore
    }
  }

  async function handleSubmitClaim() {
    setClaimError("");
    setClaimLoading(true);
    try {
      const res = await fetch("/api/v1/claims", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          reportFoundId: id,
          verificationAnswer: claimAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setClaimSuccess("Klaim berhasil dikirim! Menunggu verifikasi oleh penemu.");
      setShowClaimForm(false);
      fetchClaims();
    } catch (err: any) {
      setClaimError(err.message || "Gagal mengirim klaim.");
    } finally {
      setClaimLoading(false);
    }
  }

  async function handleClaimAction(claimId: string, status: string) {
    try {
      await fetch(`/api/v1/claims/${claimId}/status`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      fetchClaims();
      fetchReport();
    } catch (err) {
      console.error("Failed to update claim:", err);
    }
  }

  async function openChat(claim: Claim) {
    setActiveClaim(claim);
    setChatLoading(true);
    try {
      const res = await fetch(`/api/v1/messages/thread/${claim.id}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setChatMessages(data.messages || []);
    } catch (err) {
      console.error("Failed to load chat:", err);
    } finally {
      setChatLoading(false);
    }
  }

  async function sendMessage() {
    if (!chatInput.trim() || !activeClaim) return;

    try {
      await fetch("/api/v1/messages", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          claimId: activeClaim.id,
          text: chatInput,
        }),
      });
      setChatInput("");
      // Refresh messages
      const res = await fetch(`/api/v1/messages/thread/${activeClaim.id}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setChatMessages(data.messages || []);
    } catch (err) {
      console.error("Failed to send:", err);
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
        }}
      >
        <Loader2
          size={40}
          style={{ animation: "spin 1s linear infinite", color: "var(--primary)" }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!report) {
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
        <h2>Laporan Tidak Ditemukan</h2>
        <Link
          href="/reports"
          className="btn-primary"
          style={{ textDecoration: "none" }}
        >
          Kembali ke Feed
        </Link>
      </div>
    );
  }

  const cat = CATEGORIES[report.categoryId] || CATEGORIES.others;
  const CatIcon = cat.icon;
  const isOwner = currentUser?.id === report.reporter.id;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />

      {/* Header */}
      <Navbar />

      <main
        style={{
          maxWidth: 900,
          margin: "0 auto",
          padding: "32px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Back Link */}
        <div style={{ marginBottom: 16 }}>
          <Link
            href="/reports"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              textDecoration: "none",
              color: "var(--text-muted)",
              fontSize: "0.85rem",
              fontWeight: 600,
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--foreground)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--text-muted)")
            }
          >
            <ArrowLeft size={16} />
            Kembali ke Feed
          </Link>
        </div>

        {/* Report Header */}
        <div
          className="glass-card animate-fade-in-up"
          style={{ padding: 28, marginBottom: 20 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 16,
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <span
                className={
                  report.type === "LOST"
                    ? "badge badge-lost"
                    : "badge badge-found"
                }
              >
                {report.type === "LOST" ? "🔴 Hilang" : "🟢 Temuan"}
              </span>
              <span className={`badge badge-${report.status.toLowerCase()}`}>
                {report.status === "OPEN"
                  ? "Aktif"
                  : report.status === "MATCHED"
                  ? "Tercocokkan"
                  : report.status === "RESOLVED"
                  ? "Selesai"
                  : "Ditutup"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: `${cat.color}20`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CatIcon size={16} style={{ color: cat.color }} />
              </div>
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: cat.color,
                }}
              >
                {cat.label}
              </span>
            </div>
          </div>

          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              marginBottom: 12,
              lineHeight: 1.3,
            }}
          >
            {report.title}
          </h1>

          <p
            style={{
              color: "var(--text-muted)",
              lineHeight: 1.7,
              marginBottom: 20,
              fontSize: "0.95rem",
            }}
          >
            {report.description}
          </p>

          {/* Photo Gallery */}
          {report.photoUrls.length > 0 && report.photoUrls[0] !== "" && (
            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 20,
                flexWrap: "wrap",
              }}
            >
              {report.photoUrls.map((url, i) => (
                <div
                  key={i}
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 12,
                    overflow: "hidden",
                    border: "1px solid var(--border-color)",
                  }}
                >
                  <img
                    src={url}
                    alt={`Foto ${i + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Info Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 12,
            }}
          >
            <div className="glass-card-sm" style={{ padding: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--accent)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                <MapPin size={13} />
                Lokasi
              </div>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>{report.location}</p>
            </div>

            <div className="glass-card-sm" style={{ padding: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--warning)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                <Calendar size={13} />
                Tanggal Kejadian
              </div>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                {formatDate(report.dateEvent)}
              </p>
            </div>

            <div className="glass-card-sm" style={{ padding: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--primary-hover)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                <User size={13} />
                Pelapor
              </div>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                {report.reporter.fullName}
              </p>
            </div>

            <div className="glass-card-sm" style={{ padding: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--text-muted)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                <Clock size={13} />
                Dilaporkan
              </div>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                {formatDate(report.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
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
          {[
            { key: "detail", label: "Aksi", icon: Zap },
            { key: "claims", label: `Klaim (${claims.length})`, icon: Shield },
            { key: "matches", label: `Kecocokan (${matches.length})`, icon: Eye },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              style={{
                flex: 1,
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: activeTab === key ? "var(--primary)" : "transparent",
                color:
                  activeTab === key ? "white" : "var(--text-muted)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transition: "all 0.2s ease",
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab: Actions & Claim Form */}
        {activeTab === "detail" && (
          <div className="animate-fade-in">
            {/* Claim Button - Only for FOUND reports that are OPEN */}
            {report.type === "FOUND" &&
              report.status === "OPEN" &&
              !isOwner &&
              currentUser && (
                <div
                  className="glass-card"
                  style={{ padding: 24, marginBottom: 20 }}
                >
                  <h3
                    style={{
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      marginBottom: 12,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Shield size={18} style={{ color: "var(--primary)" }} />
                    Ajukan Klaim Kepemilikan
                  </h3>

                  {claimSuccess ? (
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        background: "rgba(52, 211, 153, 0.1)",
                        border: "1px solid rgba(52, 211, 153, 0.3)",
                        color: "#34d399",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <CheckCircle2 size={16} />
                      {claimSuccess}
                    </div>
                  ) : showClaimForm ? (
                    <div>
                      {report.verificationQuestion && (
                        <div
                          style={{
                            padding: 16,
                            borderRadius: 12,
                            background: "rgba(251, 191, 36, 0.1)",
                            border: "1px solid rgba(251, 191, 36, 0.2)",
                            marginBottom: 16,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              color: "var(--warning)",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              marginBottom: 6,
                            }}
                          >
                            <HelpCircle size={14} />
                            PERTANYAAN VERIFIKASI
                          </div>
                          <p style={{ margin: 0, fontSize: "0.95rem" }}>
                            {report.verificationQuestion}
                          </p>
                        </div>
                      )}

                      <label>Jawaban Anda *</label>
                      <textarea
                        className="input-field"
                        placeholder="Jawab pertanyaan verifikasi di atas atau berikan bukti kepemilikan..."
                        rows={3}
                        value={claimAnswer}
                        onChange={(e) => setClaimAnswer(e.target.value)}
                        style={{ marginBottom: 12 }}
                      />

                      {claimError && (
                        <p style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: 12 }}>
                          {claimError}
                        </p>
                      )}

                      <div style={{ display: "flex", gap: 12 }}>
                        <button
                          className="btn-primary"
                          onClick={handleSubmitClaim}
                          disabled={!claimAnswer.trim() || claimLoading}
                          style={{ opacity: claimAnswer.trim() ? 1 : 0.5 }}
                        >
                          {claimLoading ? (
                            <Loader2
                              size={16}
                              style={{ animation: "spin 1s linear infinite" }}
                            />
                          ) : (
                            "Kirim Klaim"
                          )}
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => setShowClaimForm(false)}
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.9rem",
                          marginBottom: 16,
                        }}
                      >
                        Anda merasa barang ini milik Anda? Ajukan klaim kepemilikan
                        dengan menjawab pertanyaan verifikasi.
                      </p>
                      <button
                        className="btn-primary"
                        onClick={() => setShowClaimForm(true)}
                      >
                        <Shield size={16} style={{ marginRight: 6 }} />
                        Ajukan Klaim
                      </button>
                    </div>
                  )}
                </div>
              )}

            {/* Contact Info (for matched/resolved) */}
            {(report.status === "MATCHED" || report.status === "RESOLVED") && (
              <div
                className="glass-card"
                style={{ padding: 24, marginBottom: 20 }}
              >
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    marginBottom: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <User size={18} style={{ color: "var(--accent)" }} />
                  Kontak Pelapor
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      color: "var(--text-muted)",
                    }}
                  >
                    <Mail size={16} />
                    <span>{report.reporter.email}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      color: "var(--text-muted)",
                    }}
                  >
                    <Phone size={16} />
                    <span>{report.reporter.phoneNumber}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Not logged in message */}
            {!currentUser && report.type === "FOUND" && report.status === "OPEN" && (
              <div
                className="glass-card"
                style={{ padding: 24, textAlign: "center" }}
              >
                <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
                  Silakan login untuk mengajukan klaim kepemilikan.
                </p>
                <Link
                  href="/auth"
                  className="btn-primary"
                  style={{ textDecoration: "none" }}
                >
                  Login / Daftar
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab: Claims */}
        {activeTab === "claims" && (
          <div className="animate-fade-in">
            {claims.length === 0 ? (
              <div
                className="glass-card"
                style={{
                  padding: 40,
                  textAlign: "center",
                }}
              >
                <Shield
                  size={40}
                  style={{
                    color: "var(--text-muted)",
                    marginBottom: 12,
                  }}
                />
                <p style={{ color: "var(--text-muted)" }}>
                  Belum ada klaim untuk laporan ini.
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {claims.map((claim) => (
                  <div
                    key={claim.id}
                    className="glass-card"
                    style={{ padding: 20 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            background:
                              "linear-gradient(135deg, #6366f1, #22d3ee)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: 700,
                            fontSize: "0.85rem",
                          }}
                        >
                          {claim.claimer.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p
                            style={{
                              fontWeight: 700,
                              margin: 0,
                              fontSize: "0.95rem",
                            }}
                          >
                            {claim.claimer.fullName}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.8rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {formatDate(claim.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`badge badge-${claim.status.toLowerCase()}`}
                      >
                        {claim.status}
                      </span>
                    </div>

                    <div
                      className="glass-card-sm"
                      style={{
                        padding: 14,
                        marginBottom: 12,
                      }}
                    >
                      <p
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          color: "var(--accent)",
                          marginBottom: 4,
                        }}
                      >
                        JAWABAN VERIFIKASI
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.9rem",
                          color: "var(--foreground)",
                        }}
                      >
                        {claim.verificationAnswer}
                      </p>
                    </div>

                    {/* Actions for the Finder */}
                    {isOwner && claim.status === "PENDING" && (
                      <div style={{ display: "flex", gap: 10 }}>
                        <button
                          className="btn-success btn-sm"
                          onClick={() =>
                            handleClaimAction(claim.id, "APPROVED")
                          }
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <ThumbsUp size={14} />
                          Setujui
                        </button>
                        <button
                          className="btn-danger btn-sm"
                          onClick={() =>
                            handleClaimAction(claim.id, "REJECTED")
                          }
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <ThumbsDown size={14} />
                          Tolak
                        </button>
                      </div>
                    )}

                    {/* Chat Button for Approved claims */}
                    {(claim.status === "APPROVED" ||
                      claim.status === "COMPLETED") && (
                      <button
                        className="btn-primary btn-sm"
                        onClick={() => openChat(claim)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <MessageCircle size={14} />
                        Buka Chat
                      </button>
                    )}

                    {/* Complete handover */}
                    {isOwner && claim.status === "APPROVED" && (
                      <button
                        className="btn-success btn-sm"
                        onClick={() =>
                          handleClaimAction(claim.id, "COMPLETED")
                        }
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          marginTop: 8,
                        }}
                      >
                        <CheckCircle2 size={14} />
                        Selesaikan Serah Terima
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Matches */}
        {activeTab === "matches" && (
          <div className="animate-fade-in">
            {matches.length === 0 ? (
              <div
                className="glass-card"
                style={{ padding: 40, textAlign: "center" }}
              >
                <Zap
                  size={40}
                  style={{ color: "var(--text-muted)", marginBottom: 12 }}
                />
                <p style={{ color: "var(--text-muted)" }}>
                  Belum ada kecocokan ditemukan untuk laporan ini.
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {matches.map((match: any) => {
                  const otherReport =
                    match.reportLostId === id
                      ? match.reportFound
                      : match.reportLost;
                  return (
                    <Link
                      key={match.id}
                      href={`/reports/${otherReport?.id || "#"}`}
                      className="glass-card"
                      style={{
                        padding: 20,
                        textDecoration: "none",
                        color: "var(--foreground)",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor =
                          "var(--primary)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor =
                          "var(--glass-border)";
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 12,
                        }}
                      >
                        <h4 style={{ fontWeight: 700, margin: 0 }}>
                          {otherReport?.title || "Laporan Terkait"}
                        </h4>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              color:
                                match.score >= 80
                                  ? "var(--success)"
                                  : match.score >= 60
                                  ? "var(--warning)"
                                  : "var(--danger)",
                              fontWeight: 800,
                              fontSize: "1.1rem",
                            }}
                          >
                            {match.score}%
                          </span>
                          <span
                            className={`badge badge-${match.status.toLowerCase()}`}
                          >
                            {match.status}
                          </span>
                        </div>
                      </div>
                      <div className="score-bar">
                        <div
                          className="score-bar-fill"
                          style={{
                            width: `${match.score}%`,
                            background:
                              match.score >= 80
                                ? "linear-gradient(90deg, #10b981, #34d399)"
                                : match.score >= 60
                                ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                                : "linear-gradient(90deg, #ef4444, #f87171)",
                          }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Chat Modal Overlay */}
        {activeClaim && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              background: "rgba(0, 0, 0, 0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
            }}
            onClick={() => setActiveClaim(null)}
          >
            <div
              className="glass-card animate-fade-in-up"
              style={{
                width: "100%",
                maxWidth: 500,
                maxHeight: "80vh",
                display: "flex",
                flexDirection: "column",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Chat Header */}
              <div
                style={{
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <MessageCircle
                    size={18}
                    style={{ color: "var(--primary)" }}
                  />
                  <span style={{ fontWeight: 700 }}>Chat Room</span>
                </div>
                <button
                  onClick={() => setActiveClaim(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    fontSize: "1.2rem",
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Chat Messages */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  minHeight: 300,
                }}
              >
                {chatLoading ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: 40,
                      color: "var(--text-muted)",
                    }}
                  >
                    <Loader2
                      size={24}
                      style={{ animation: "spin 1s linear infinite" }}
                    />
                  </div>
                ) : chatMessages.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: 40,
                      color: "var(--text-muted)",
                    }}
                  >
                    <MessageCircle
                      size={32}
                      style={{ marginBottom: 8, opacity: 0.5 }}
                    />
                    <p>Belum ada pesan. Mulai percakapan!</p>
                  </div>
                ) : (
                  chatMessages.map((msg) => {
                    const isMe = msg.sender.id === currentUser?.id;
                    return (
                      <div
                        key={msg.id}
                        style={{
                          display: "flex",
                          justifyContent: isMe ? "flex-end" : "flex-start",
                        }}
                      >
                        <div
                          style={{
                            maxWidth: "75%",
                            padding: "10px 16px",
                            borderRadius: isMe
                              ? "16px 16px 4px 16px"
                              : "16px 16px 16px 4px",
                            background: isMe
                              ? "linear-gradient(135deg, #6366f1, #818cf8)"
                              : "var(--surface-elevated)",
                            color: isMe ? "white" : "var(--foreground)",
                          }}
                        >
                          {!isMe && (
                            <p
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                color: "var(--accent)",
                                margin: "0 0 4px",
                              }}
                            >
                              {msg.sender.fullName}
                            </p>
                          )}
                          <p style={{ margin: 0, fontSize: "0.9rem" }}>
                            {msg.text}
                          </p>
                          <p
                            style={{
                              margin: "4px 0 0",
                              fontSize: "0.65rem",
                              opacity: 0.7,
                              textAlign: "right",
                            }}
                          >
                            {formatTime(msg.sentAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div
                style={{
                  padding: "12px 20px",
                  borderTop: "1px solid var(--border-color)",
                  display: "flex",
                  gap: 10,
                }}
              >
                <input
                  type="text"
                  className="input-field"
                  placeholder="Ketik pesan..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  style={{ flex: 1, padding: "10px 16px" }}
                />
                <button
                  className="btn-primary btn-sm"
                  onClick={sendMessage}
                  disabled={!chatInput.trim()}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 44,
                    height: 44,
                    padding: 0,
                    borderRadius: 12,
                    opacity: chatInput.trim() ? 1 : 0.5,
                  }}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    </div>
  );
}
