"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  MapPin,
  Calendar,
  FileText,
  Tag,
  HelpCircle,
  Smartphone,
  Key,
  Briefcase,
  Package,
  CheckCircle2,
  X,
  ImagePlus,
  Loader2,
  ChevronRight,
  Eye,
  Search,
} from "lucide-react";

const CATEGORIES = [
  { id: "electronics", label: "Elektronik", icon: Smartphone, color: "#6366f1", desc: "HP, Laptop, Tablet, dll." },
  { id: "wallets", label: "Dompet & Kartu", icon: Briefcase, color: "#22d3ee", desc: "Dompet, KTP, SIM, dll." },
  { id: "keys", label: "Kunci", icon: Key, color: "#f472b6", desc: "Kunci rumah, mobil, dll." },
  { id: "documents", label: "Dokumen", icon: FileText, color: "#fbbf24", desc: "Sertifikat, Ijazah, dll." },
  { id: "others", label: "Lainnya", icon: Package, color: "#34d399", desc: "Barang lain yang tidak termasuk." },
];

export default function NewReportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    type: "" as "" | "LOST" | "FOUND",
    title: "",
    description: "",
    categoryId: "",
    location: "",
    dateEvent: "",
    verificationQuestion: "",
    photoUrls: [] as string[],
  });

  function updateField(key: string, value: string | string[]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setFormData((prev) => ({
            ...prev,
            photoUrls: [...prev.photoUrls, ev.target!.result as string],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function removeImage(index: number) {
    setFormData((prev) => ({
      ...prev,
      photoUrls: prev.photoUrls.filter((_, i) => i !== index),
    }));
  }

  function canProceed(): boolean {
    if (step === 1) return !!formData.type;
    if (step === 2) return !!formData.categoryId;
    if (step === 3)
      return (
        !!formData.title &&
        !!formData.description &&
        !!formData.location &&
        !!formData.dateEvent
      );
    return true;
  }

  async function handleSubmit() {
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Anda harus login terlebih dahulu.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess("Laporan berhasil dibuat! Mengarahkan ke halaman detail...");
      setTimeout(() => {
        router.push(`/reports/${data.reportId}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Gagal membuat laporan.");
    } finally {
      setLoading(false);
    }
  }

  const totalSteps = 4;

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
            maxWidth: 800,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/reports"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              textDecoration: "none",
              color: "var(--text-muted)",
              fontSize: "0.9rem",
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
            <ArrowLeft size={18} />
            Kembali
          </Link>
          <span
            className="gradient-text"
            style={{ fontWeight: 700, fontSize: "1rem" }}
          >
            Buat Laporan Baru
          </span>
        </div>
      </header>

      <main
        style={{
          maxWidth: 700,
          margin: "0 auto",
          padding: "40px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Progress Bar */}
        <div
          className="animate-fade-in-up"
          style={{ marginBottom: 40 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            {["Tipe", "Kategori", "Detail", "Review"].map((label, i) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  flex: 1,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    transition: "all 0.3s ease",
                    background:
                      i + 1 < step
                        ? "var(--success)"
                        : i + 1 === step
                        ? "var(--primary)"
                        : "var(--surface)",
                    color: i + 1 <= step ? "white" : "var(--text-muted)",
                    border:
                      i + 1 === step
                        ? "2px solid var(--primary)"
                        : "2px solid var(--border-color)",
                  }}
                >
                  {i + 1 < step ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color:
                      i + 1 === step
                        ? "var(--foreground)"
                        : "var(--text-muted)",
                  }}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className="score-bar" style={{ height: 4 }}>
            <div
              className="score-bar-fill"
              style={{
                width: `${((step - 1) / (totalSteps - 1)) * 100}%`,
                background: "linear-gradient(90deg, #6366f1, #22d3ee)",
              }}
            />
          </div>
        </div>

        {/* Step 1: Type Selection */}
        {step === 1 && (
          <div className="animate-fade-in-up">
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              Apa yang ingin Anda laporkan?
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                marginBottom: 32,
                fontSize: "0.95rem",
              }}
            >
              Pilih tipe laporan yang sesuai dengan situasi Anda.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {/* LOST */}
              <button
                onClick={() => updateField("type", "LOST")}
                className="glass-card"
                style={{
                  padding: 32,
                  textAlign: "center",
                  cursor: "pointer",
                  border:
                    formData.type === "LOST"
                      ? "2px solid #f87171"
                      : "1px solid var(--glass-border)",
                  background:
                    formData.type === "LOST"
                      ? "rgba(248, 113, 113, 0.1)"
                      : "var(--glass)",
                  transition: "all 0.3s ease",
                }}
              >
                <div
                  style={{
                    fontSize: "3rem",
                    marginBottom: 16,
                  }}
                >
                  😔
                </div>
                <h3
                  style={{
                    fontSize: "1.2rem",
                    fontWeight: 700,
                    marginBottom: 8,
                    color: formData.type === "LOST" ? "#f87171" : "var(--foreground)",
                  }}
                >
                  Barang Hilang
                </h3>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                    margin: 0,
                  }}
                >
                  Saya kehilangan barang dan membutuhkan bantuan untuk menemukannya.
                </p>
              </button>

              {/* FOUND */}
              <button
                onClick={() => updateField("type", "FOUND")}
                className="glass-card"
                style={{
                  padding: 32,
                  textAlign: "center",
                  cursor: "pointer",
                  border:
                    formData.type === "FOUND"
                      ? "2px solid #34d399"
                      : "1px solid var(--glass-border)",
                  background:
                    formData.type === "FOUND"
                      ? "rgba(52, 211, 153, 0.1)"
                      : "var(--glass)",
                  transition: "all 0.3s ease",
                }}
              >
                <div
                  style={{
                    fontSize: "3rem",
                    marginBottom: 16,
                  }}
                >
                  🎉
                </div>
                <h3
                  style={{
                    fontSize: "1.2rem",
                    fontWeight: 700,
                    marginBottom: 8,
                    color: formData.type === "FOUND" ? "#34d399" : "var(--foreground)",
                  }}
                >
                  Barang Temuan
                </h3>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                    margin: 0,
                  }}
                >
                  Saya menemukan barang dan ingin mengembalikannya ke pemilik.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Category Selection */}
        {step === 2 && (
          <div className="animate-fade-in-up">
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              Pilih Kategori Barang
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                marginBottom: 32,
                fontSize: "0.95rem",
              }}
            >
              Kategori membantu kami mencocokkan laporan Anda lebih akurat.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: 12,
              }}
            >
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = formData.categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => updateField("categoryId", cat.id)}
                    className="glass-card-sm"
                    style={{
                      padding: 20,
                      textAlign: "left",
                      cursor: "pointer",
                      border: isSelected
                        ? `2px solid ${cat.color}`
                        : "1px solid var(--glass-border)",
                      background: isSelected
                        ? `${cat.color}15`
                        : "var(--glass)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: `${cat.color}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 12,
                      }}
                    >
                      <Icon size={20} style={{ color: cat.color }} />
                    </div>
                    <h4
                      style={{
                        fontWeight: 700,
                        marginBottom: 4,
                        color: isSelected ? cat.color : "var(--foreground)",
                      }}
                    >
                      {cat.label}
                    </h4>
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      {cat.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Detail Form */}
        {step === 3 && (
          <div className="animate-fade-in-up">
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              Detail Laporan
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                marginBottom: 32,
                fontSize: "0.95rem",
              }}
            >
              Berikan informasi selengkap mungkin agar barang lebih mudah dikenali.
            </p>

            <div
              className="glass-card"
              style={{ padding: 28 }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Title */}
                <div>
                  <label>
                    <Tag size={14} style={{ marginRight: 6 }} />
                    Judul Laporan *
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Contoh: Dompet hitam merk Fossil"
                    value={formData.title}
                    onChange={(e) => updateField("title", e.target.value)}
                  />
                </div>

                {/* Description */}
                <div>
                  <label>
                    <FileText size={14} style={{ marginRight: 6 }} />
                    Deskripsi *
                  </label>
                  <textarea
                    className="input-field"
                    placeholder="Deskripsikan barang secara detail: warna, ukuran, ciri khusus, isi dompet, dll."
                    rows={4}
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                  />
                </div>

                {/* Location */}
                <div>
                  <label>
                    <MapPin size={14} style={{ marginRight: 6 }} />
                    Lokasi *
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Contoh: Mall Grand Indonesia, lantai 3"
                    value={formData.location}
                    onChange={(e) => updateField("location", e.target.value)}
                  />
                </div>

                {/* Date Event */}
                <div>
                  <label>
                    <Calendar size={14} style={{ marginRight: 6 }} />
                    Tanggal Kejadian *
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.dateEvent}
                    onChange={(e) => updateField("dateEvent", e.target.value)}
                  />
                </div>

                {/* Verification Question (FOUND only) */}
                {formData.type === "FOUND" && (
                  <div>
                    <label>
                      <HelpCircle size={14} style={{ marginRight: 6 }} />
                      Pertanyaan Verifikasi
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Contoh: Apa warna tali dompet ini?"
                      value={formData.verificationQuestion}
                      onChange={(e) =>
                        updateField("verificationQuestion", e.target.value)
                      }
                    />
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                        marginTop: 6,
                      }}
                    >
                      Pertanyaan ini akan ditanyakan ke pihak yang mengklaim barang ini
                      untuk verifikasi kepemilikan.
                    </p>
                  </div>
                )}

                {/* Photo Upload */}
                <div>
                  <label>
                    <ImagePlus size={14} style={{ marginRight: 6 }} />
                    Foto Barang (opsional)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: "none" }}
                    onChange={handleImageUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      width: "100%",
                      padding: 24,
                      border: "2px dashed var(--border-color)",
                      borderRadius: 12,
                      background: "var(--surface)",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor =
                        "var(--primary)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor =
                        "var(--border-color)";
                    }}
                  >
                    <Upload size={24} />
                    <span style={{ fontSize: "0.85rem" }}>
                      Klik untuk unggah foto
                    </span>
                  </button>

                  {formData.photoUrls.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      {formData.photoUrls.map((url, i) => (
                        <div
                          key={i}
                          style={{
                            position: "relative",
                            width: 80,
                            height: 80,
                            borderRadius: 8,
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
                          <button
                            onClick={() => removeImage(i)}
                            style={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              width: 20,
                              height: 20,
                              borderRadius: "50%",
                              border: "none",
                              background: "rgba(239, 68, 68, 0.9)",
                              color: "white",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="animate-fade-in-up">
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              Review Laporan Anda
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                marginBottom: 32,
                fontSize: "0.95rem",
              }}
            >
              Pastikan semua informasi sudah benar sebelum mengirim.
            </p>

            <div
              className="glass-card"
              style={{ padding: 28 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <span
                  className={
                    formData.type === "LOST"
                      ? "badge badge-lost"
                      : "badge badge-found"
                  }
                  style={{ fontSize: "0.85rem", padding: "6px 16px" }}
                >
                  {formData.type === "LOST" ? "🔴 Barang Hilang" : "🟢 Barang Temuan"}
                </span>
                <span
                  className="badge badge-open"
                  style={{ fontSize: "0.85rem", padding: "6px 16px" }}
                >
                  {CATEGORIES.find((c) => c.id === formData.categoryId)?.label}
                </span>
              </div>

              <h3
                style={{
                  fontSize: "1.3rem",
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                {formData.title}
              </h3>

              <p
                style={{
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                  marginBottom: 20,
                }}
              >
                {formData.description}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  marginBottom: 20,
                }}
              >
                <div
                  className="glass-card-sm"
                  style={{ padding: 16 }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--accent)",
                      marginBottom: 4,
                      fontSize: "0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    <MapPin size={14} />
                    Lokasi
                  </div>
                  <p style={{ margin: 0, fontSize: "0.95rem" }}>
                    {formData.location}
                  </p>
                </div>
                <div
                  className="glass-card-sm"
                  style={{ padding: 16 }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--warning)",
                      marginBottom: 4,
                      fontSize: "0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    <Calendar size={14} />
                    Tanggal
                  </div>
                  <p style={{ margin: 0, fontSize: "0.95rem" }}>
                    {new Date(formData.dateEvent).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {formData.verificationQuestion && (
                <div
                  className="glass-card-sm"
                  style={{
                    padding: 16,
                    marginBottom: 20,
                    borderColor: "rgba(251, 191, 36, 0.3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--warning)",
                      marginBottom: 4,
                      fontSize: "0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    <HelpCircle size={14} />
                    Pertanyaan Verifikasi
                  </div>
                  <p style={{ margin: 0, fontSize: "0.95rem" }}>
                    {formData.verificationQuestion}
                  </p>
                </div>
              )}

              {formData.photoUrls.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  {formData.photoUrls.map((url, i) => (
                    <div
                      key={i}
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 8,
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
            </div>
          </div>
        )}

        {/* Error / Success messages */}
        {error && (
          <div
            className="animate-fade-in"
            style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 12,
              background: "rgba(248, 113, 113, 0.1)",
              border: "1px solid rgba(248, 113, 113, 0.3)",
              color: "#f87171",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <X size={16} />
            {error}
          </div>
        )}

        {success && (
          <div
            className="animate-fade-in"
            style={{
              marginTop: 16,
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
            {success}
          </div>
        )}

        {/* Navigation Buttons */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 32,
          }}
        >
          {step > 1 ? (
            <button
              className="btn-secondary"
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft size={16} style={{ marginRight: 6 }} />
              Kembali
            </button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <button
              className="btn-primary"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: canProceed() ? 1 : 0.5,
              }}
            >
              Lanjut
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? (
                <>
                  <Loader2
                    size={16}
                    style={{ animation: "spin 1s linear infinite" }}
                  />
                  Mengirim...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Kirim Laporan
                </>
              )}
            </button>
          )}
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    </div>
  );
}
