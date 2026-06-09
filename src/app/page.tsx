"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Search,
  MapPin,
  Bell,
  Shield,
  Zap,
  ArrowRight,
  Smartphone,
  Key,
  Briefcase,
  FileText,
  Package,
  ChevronRight,
  Eye,
  Clock,
  CheckCircle2,
  Users,
  TrendingUp,
  Target,
} from "lucide-react";

const CATEGORIES = [
  { id: "electronics", label: "Elektronik", icon: Smartphone, color: "#6366f1" },
  { id: "wallets", label: "Dompet & Kartu", icon: Briefcase, color: "#22d3ee" },
  { id: "keys", label: "Kunci", icon: Key, color: "#f472b6" },
  { id: "documents", label: "Dokumen", icon: FileText, color: "#fbbf24" },
  { id: "others", label: "Lainnya", icon: Package, color: "#34d399" },
];

interface ReportCard {
  id: string;
  type: string;
  title: string;
  location: string;
  dateEvent: string;
  status: string;
  categoryId: string;
  photoUrls: string[];
  createdAt: string;
}

export default function LandingPage() {
  const [recentReports, setRecentReports] = useState<ReportCard[]>([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, resolved: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  async function fetchReports() {
    try {
      const res = await fetch("/api/v1/reports?limit=6");
      const data = await res.json();
      setRecentReports(data.data || []);

      const total = data.pagination?.totalItems || 0;
      const lost = (data.data || []).filter((r: ReportCard) => r.type === "LOST").length;
      const found = (data.data || []).filter((r: ReportCard) => r.type === "FOUND").length;
      setStats({ total, lost, found, resolved: 0 });
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/reports?q=${encodeURIComponent(searchQuery)}`;
    }
  }

  function getCategoryIcon(categoryId: string) {
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    return cat || CATEGORIES[4];
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <>
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-6">
        <div className="max-w-4xl mx-auto text-center animate-fade-in-up">
          <div className="badge badge-open mb-6 mx-auto" style={{ display: "inline-flex" }}>
            <Zap size={14} />
            Platform Barang Hilang & Temuan #1 Indonesia
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
            Kehilangan Barang?
            <br />
            <span className="gradient-text">Kami Bantu Temukan.</span>
          </h1>

          <p className="text-lg text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Laporkan barang hilang atau temuan Anda. Sistem pencocokan otomatis kami
            akan menghubungkan pemilik dengan penemu secara{" "}
            <strong className="text-foreground">aman</strong> dan{" "}
            <strong className="text-foreground">cepat</strong>.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="glass-card flex items-center px-4 py-2 gap-3" style={{ borderRadius: "16px" }}>
              <Search size={22} className="text-text-muted flex-shrink-0" />
              <input
                type="text"
                placeholder='Cari "iPhone hitam" atau "dompet kulit"...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none flex-1 text-foreground py-3"
                style={{ fontSize: "1.05rem" }}
              />
              <button type="submit" className="btn-primary btn-sm flex items-center gap-2">
                Cari <ArrowRight size={16} />
              </button>
            </div>
          </form>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/reports/new?type=LOST"
              className="glass-card flex items-center gap-3 px-6 py-4 no-underline text-foreground transition-all hover:scale-105"
              style={{ cursor: "pointer" }}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "rgba(248, 113, 113, 0.15)" }}>
                <Target size={20} color="#f87171" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">Lapor Hilang</div>
                <div className="text-xs text-text-muted">Saya kehilangan barang</div>
              </div>
              <ChevronRight size={18} className="text-text-muted" />
            </Link>

            <Link
              href="/reports/new?type=FOUND"
              className="glass-card flex items-center gap-3 px-6 py-4 no-underline text-foreground transition-all hover:scale-105"
              style={{ cursor: "pointer" }}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "rgba(52, 211, 153, 0.15)" }}>
                <Eye size={20} color="#34d399" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">Lapor Temuan</div>
                <div className="text-xs text-text-muted">Saya menemukan barang</div>
              </div>
              <ChevronRight size={18} className="text-text-muted" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 pb-16">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 stagger">
          {[
            { label: "Total Laporan", value: stats.total, icon: FileText, color: "#6366f1" },
            { label: "Barang Hilang", value: stats.lost, icon: Target, color: "#f87171" },
            { label: "Barang Ditemukan", value: stats.found, icon: Eye, color: "#34d399" },
            { label: "Berhasil Kembali", value: stats.resolved, icon: CheckCircle2, color: "#fbbf24" },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-5 text-center animate-fade-in-up">
              <stat.icon size={24} style={{ color: stat.color }} className="mx-auto mb-2" />
              <div className="text-3xl font-extrabold mb-1" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-xs text-text-muted font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Shortcuts */}
      <section className="px-6 pb-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Cari Berdasarkan <span className="gradient-text">Kategori</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 stagger">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/reports?category=${cat.id}`}
                className="glass-card p-5 text-center no-underline text-foreground transition-all hover:scale-105 animate-fade-in-up cursor-pointer"
              >
                <div
                  className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ background: `${cat.color}20` }}
                >
                  <cat.icon size={24} style={{ color: cat.color }} />
                </div>
                <div className="text-sm font-semibold">{cat.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Reports */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">
              Laporan <span className="gradient-text">Terbaru</span>
            </h2>
            <Link href="/reports" className="btn-secondary btn-sm no-underline flex items-center gap-2">
              Lihat Semua <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-20 text-text-muted">Memuat laporan...</div>
          ) : recentReports.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Package size={48} className="mx-auto mb-4 text-text-muted" />
              <p className="text-text-muted">Belum ada laporan. Jadilah yang pertama!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
              {recentReports.map((report) => {
                const catInfo = getCategoryIcon(report.categoryId);
                return (
                  <Link
                    key={report.id}
                    href={`/reports/${report.id}`}
                    className="glass-card overflow-hidden no-underline text-foreground transition-all hover:scale-[1.02] hover:border-primary animate-fade-in-up"
                    style={{ cursor: "pointer" }}
                  >
                    {/* Card image / placeholder */}
                    <div
                      className="h-40 relative overflow-hidden flex items-center justify-center"
                      style={{
                        background: report.photoUrls?.[0]
                          ? `url(${report.photoUrls[0]}) center/cover no-repeat`
                          : `linear-gradient(135deg, ${catInfo.color}15, ${catInfo.color}05)`,
                      }}
                    >
                      {!report.photoUrls?.[0] && (
                        <catInfo.icon size={48} style={{ color: catInfo.color, opacity: 0.3 }} />
                      )}
                      <div className="absolute top-3 left-3">
                        <span className={`badge ${report.type === "LOST" ? "badge-lost" : "badge-found"}`}>
                          {report.type === "LOST" ? "Hilang" : "Ditemukan"}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className={`badge badge-${report.status.toLowerCase()}`}>
                          {report.status}
                        </span>
                      </div>
                    </div>

                    {/* Card body */}
                    <div className="p-5">
                      <h3 className="font-bold text-lg mb-2 leading-tight">{report.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-text-muted mb-2">
                        <MapPin size={14} />
                        <span className="truncate">{report.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-text-muted">
                        <Clock size={14} />
                        <span>{formatDate(report.dateEvent)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 pb-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Kenapa Memilih <span className="gradient-text">HilangTemu</span>?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger">
            {[
              {
                icon: Zap,
                title: "Pencocokan Otomatis",
                desc: "Algoritma cerdas mencocokkan barang hilang dengan temuan berdasarkan kategori, lokasi, waktu, dan deskripsi.",
                color: "#6366f1",
              },
              {
                icon: Shield,
                title: "Verifikasi Aman",
                desc: "Pertanyaan rahasia & bukti kepemilikan mencegah klaim palsu. Identitas terlindungi hingga verifikasi selesai.",
                color: "#22d3ee",
              },
              {
                icon: Bell,
                title: "Notifikasi Real-Time",
                desc: "Dapatkan pemberitahuan otomatis ketika ada barang yang cocok dengan laporan Anda.",
                color: "#fbbf24",
              },
            ].map((feature, i) => (
              <div key={i} className="glass-card p-8 text-center animate-fade-in-up">
                <div
                  className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                  style={{ background: `${feature.color}15` }}
                >
                  <feature.icon size={32} style={{ color: feature.color }} />
                </div>
                <h3 className="font-bold text-lg mb-3">{feature.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-card-sm py-8 px-6" style={{ borderRadius: 0 }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="gradient-text font-bold text-lg">HilangTemu</span>
            <span className="text-text-muted text-sm">— Lost & Found Digital Platform</span>
          </div>
          <div className="text-text-muted text-sm">
            © {new Date().getFullYear()} HilangTemu. Dibuat dengan ❤️ di Indonesia.
          </div>
        </div>
      </footer>
    </>
  );
}
