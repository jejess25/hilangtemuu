"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import {
  Search,
  MapPin,
  Clock,
  Filter,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Key,
  Briefcase,
  FileText,
  Package,
  Plus,
  Eye,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LayoutGrid,
  List,
  SlidersHorizontal,
} from "lucide-react";

const CATEGORIES = [
  { id: "", label: "Semua", icon: LayoutGrid, color: "#94a3b8" },
  { id: "electronics", label: "Elektronik", icon: Smartphone, color: "#6366f1" },
  { id: "wallets", label: "Dompet & Kartu", icon: Briefcase, color: "#22d3ee" },
  { id: "keys", label: "Kunci", icon: Key, color: "#f472b6" },
  { id: "documents", label: "Dokumen", icon: FileText, color: "#fbbf24" },
  { id: "others", label: "Lainnya", icon: Package, color: "#34d399" },
];

const STATUS_OPTIONS = [
  { value: "OPEN", label: "Aktif", color: "#22d3ee" },
  { value: "MATCHED", label: "Tercocokkan", color: "#818cf8" },
  { value: "RESOLVED", label: "Selesai", color: "#34d399" },
  { value: "CLOSED", label: "Ditutup", color: "#94a3b8" },
];

interface Report {
  id: string;
  type: string;
  title: string;
  description: string;
  location: string;
  dateEvent: string;
  status: string;
  categoryId: string;
  photoUrls: string[];
  createdAt: string;
  reporter: {
    fullName: string;
    email: string;
  };
}

export default function ReportsFeedPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    fetchReports();
  }, [currentPage, typeFilter, categoryFilter, statusFilter]);

  async function fetchReports() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      params.set("limit", "12");
      if (typeFilter) params.set("type", typeFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (searchQuery) params.set("q", searchQuery);

      const res = await fetch(`/api/v1/reports?${params}`);
      const data = await res.json();
      setReports(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalItems(data.pagination?.totalItems || 0);
    } catch (err) {
      console.error("Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setCurrentPage(1);
    fetchReports();
  }

  function getCategoryIcon(catId: string) {
    const cat = CATEGORIES.find((c) => c.id === catId);
    return cat || CATEGORIES[5];
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getTimeSince(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "Baru saja";
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} hari lalu`;
    return formatDate(dateStr);
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      {/* Ambient glows */}
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />

      {/* Header */}
      <Navbar />

      <main
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "32px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Page Title */}
        <div className="animate-fade-in-up" style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            <span className="gradient-text">Feed Laporan</span>
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Temukan barang hilang atau laporkan temuan Anda.{" "}
            <span style={{ color: "var(--accent)" }}>{totalItems}</span> laporan
            aktif.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div
          className="glass-card animate-fade-in-up"
          style={{
            padding: 20,
            marginBottom: 24,
            animationDelay: "80ms",
          }}
        >
          <form
            onSubmit={handleSearch}
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: "1 1 300px",
                position: "relative",
              }}
            >
              <Search
                size={18}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                type="text"
                placeholder="Cari judul, deskripsi, atau lokasi..."
                className="input-field"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: 42 }}
              />
            </div>
            <button type="submit" className="btn-primary btn-sm">
              <Search size={16} />
              Cari
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowFilters(!showFilters)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                borderColor: showFilters
                  ? "var(--primary)"
                  : "var(--border-color)",
              }}
            >
              <SlidersHorizontal size={16} />
              Filter
            </button>
            <div
              style={{
                display: "flex",
                gap: 4,
                background: "var(--surface)",
                borderRadius: 8,
                padding: 4,
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  background:
                    viewMode === "grid" ? "var(--primary)" : "transparent",
                  color:
                    viewMode === "grid"
                      ? "white"
                      : "var(--text-muted)",
                  transition: "all 0.2s ease",
                }}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  background:
                    viewMode === "list" ? "var(--primary)" : "transparent",
                  color:
                    viewMode === "list"
                      ? "white"
                      : "var(--text-muted)",
                  transition: "all 0.2s ease",
                }}
              >
                <List size={16} />
              </button>
            </div>
          </form>

          {/* Expanded Filters */}
          {showFilters && (
            <div
              className="animate-fade-in"
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                marginTop: 16,
                paddingTop: 16,
                borderTop: "1px solid var(--border-color)",
              }}
            >
              {/* Type Filter */}
              <div>
                <label style={{ fontSize: "0.8rem", marginBottom: 8 }}>Tipe</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {[
                    { value: "", label: "Semua" },
                    { value: "LOST", label: "🔴 Hilang" },
                    { value: "FOUND", label: "🟢 Temuan" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setTypeFilter(opt.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 8,
                        border:
                          typeFilter === opt.value
                            ? "1px solid var(--primary)"
                            : "1px solid var(--border-color)",
                        background:
                          typeFilter === opt.value
                            ? "rgba(99, 102, 241, 0.15)"
                            : "var(--surface)",
                        color: "var(--foreground)",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        transition: "all 0.2s ease",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label style={{ fontSize: "0.8rem", marginBottom: 8 }}>
                  Kategori
                </label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setCategoryFilter(cat.id);
                          setCurrentPage(1);
                        }}
                        style={{
                          padding: "6px 14px",
                          borderRadius: 8,
                          border:
                            categoryFilter === cat.id
                              ? `1px solid ${cat.color}`
                              : "1px solid var(--border-color)",
                          background:
                            categoryFilter === cat.id
                              ? `${cat.color}20`
                              : "var(--surface)",
                          color: "var(--foreground)",
                          cursor: "pointer",
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          transition: "all 0.2s ease",
                        }}
                      >
                        <Icon size={14} style={{ color: cat.color }} />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label style={{ fontSize: "0.8rem", marginBottom: 8 }}>
                  Status
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => {
                        setStatusFilter(s.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 8,
                        border:
                          statusFilter === s.value
                            ? `1px solid ${s.color}`
                            : "1px solid var(--border-color)",
                        background:
                          statusFilter === s.value
                            ? `${s.color}20`
                            : "var(--surface)",
                        color: "var(--foreground)",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        transition: "all 0.2s ease",
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reports Grid / List */}
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: 80,
              color: "var(--text-muted)",
            }}
          >
            <RefreshCw
              size={32}
              style={{ animation: "spin 1s linear infinite" }}
            />
            <p style={{ marginTop: 16 }}>Memuat laporan...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : reports.length === 0 ? (
          <div
            className="glass-card"
            style={{
              textAlign: "center",
              padding: 80,
            }}
          >
            <AlertTriangle
              size={48}
              style={{ color: "var(--warning)", marginBottom: 16 }}
            />
            <h3 style={{ fontSize: "1.2rem", marginBottom: 8 }}>
              Tidak ada laporan ditemukan
            </h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
              Coba ubah filter atau kata kunci pencarian Anda.
            </p>
            <Link
              href="/reports/new"
              className="btn-primary"
              style={{ textDecoration: "none" }}
            >
              <Plus size={18} /> Buat Laporan Baru
            </Link>
          </div>
        ) : (
          <div
            className="stagger"
            style={{
              display: viewMode === "grid" ? "grid" : "flex",
              gridTemplateColumns:
                viewMode === "grid"
                  ? "repeat(auto-fill, minmax(340px, 1fr))"
                  : undefined,
              flexDirection: viewMode === "list" ? "column" : undefined,
              gap: 16,
            }}
          >
            {reports.map((report) => {
              const cat = getCategoryIcon(report.categoryId);
              const CatIcon = cat.icon;
              return (
                <Link
                  key={report.id}
                  href={`/reports/${report.id}`}
                  className="glass-card-sm animate-fade-in-up"
                  style={{
                    textDecoration: "none",
                    color: "var(--foreground)",
                    display: viewMode === "list" ? "flex" : "block",
                    gap: viewMode === "list" ? 20 : undefined,
                    padding: 0,
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.transform =
                      "translateY(-4px)";
                    (e.currentTarget as HTMLElement).style.borderColor =
                      "var(--primary)";
                    (e.currentTarget as HTMLElement).style.boxShadow =
                      "0 12px 40px rgba(99, 102, 241, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.transform =
                      "translateY(0)";
                    (e.currentTarget as HTMLElement).style.borderColor =
                      "var(--glass-border)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                >
                  {/* Card Header with Type Badge */}
                  <div
                    style={{
                      padding: "16px 20px 12px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flex: viewMode === "list" ? "0 0 auto" : undefined,
                    }}
                  >
                    <span
                      className={
                        report.type === "LOST" ? "badge badge-lost" : "badge badge-found"
                      }
                    >
                      {report.type === "LOST" ? "🔴 Hilang" : "🟢 Temuan"}
                    </span>
                    <span
                      className={`badge badge-${report.status.toLowerCase()}`}
                    >
                      {report.status === "OPEN"
                        ? "Aktif"
                        : report.status === "MATCHED"
                        ? "Tercocokkan"
                        : report.status === "RESOLVED"
                        ? "Selesai"
                        : "Ditutup"}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div
                    style={{
                      padding: "0 20px 16px",
                      flex: viewMode === "list" ? 1 : undefined,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginBottom: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: `${cat.color}20`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <CatIcon size={18} style={{ color: cat.color }} />
                      </div>
                      <h3
                        style={{
                          fontSize: "1.05rem",
                          fontWeight: 700,
                          margin: 0,
                          lineHeight: 1.3,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {report.title}
                      </h3>
                    </div>

                    <p
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.875rem",
                        lineHeight: 1.5,
                        margin: "0 0 12px",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {report.description}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 12,
                        fontSize: "0.8rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <MapPin size={13} style={{ color: "var(--accent)" }} />
                        {report.location}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <Clock size={13} style={{ color: "var(--warning)" }} />
                        {formatDate(report.dateEvent)}
                      </span>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div
                    style={{
                      padding: "12px 20px",
                      borderTop: "1px solid var(--border-color)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                      flex: viewMode === "list" ? "0 0 auto" : undefined,
                    }}
                  >
                    <span>{report.reporter?.fullName || "Anonim"}</span>
                    <span>{getTimeSince(report.createdAt)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
              marginTop: 40,
            }}
          >
            <button
              className="btn-secondary btn-sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                opacity: currentPage <= 1 ? 0.4 : 1,
              }}
            >
              <ChevronLeft size={16} /> Prev
            </button>

            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let page: number;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (currentPage <= 3) {
                page = i + 1;
              } else if (currentPage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = currentPage - 2 + i;
              }
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    border:
                      currentPage === page
                        ? "1px solid var(--primary)"
                        : "1px solid var(--border-color)",
                    background:
                      currentPage === page
                        ? "var(--primary)"
                        : "var(--surface)",
                    color:
                      currentPage === page
                        ? "white"
                        : "var(--foreground)",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    transition: "all 0.2s ease",
                  }}
                >
                  {page}
                </button>
              );
            })}

            <button
              className="btn-secondary btn-sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                opacity: currentPage >= totalPages ? 0.4 : 1,
              }}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
