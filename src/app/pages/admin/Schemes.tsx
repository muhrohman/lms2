import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Eye, X, Loader2 } from "lucide-react";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { apiFetch } from "../../../utils/api";

interface Scheme {
  id: string | number;
  name: string;
  thumbnail: string;
  description: string;
  competencies: string[];
  duration: number;
  participants: number;
  status: "active" | "inactive" | "draft";
  level: "pemula" | "menengah" | "mahir";
}

interface SchemeFormData {
  name: string;
  thumbnail: string;
  description: string;
  competencies: string;
  duration: number;
  status: string;
  level: string;
}

const INITIAL_FORM_DATA: SchemeFormData = {
  name: "",
  thumbnail: "",
  description: "",
  competencies: "",
  duration: 3,
  status: "active",
  level: "pemula",
};

export function AdminSchemes() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);

  // States UI & Loading
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // States Modals
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");

  // States Data
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [formData, setFormData] = useState<SchemeFormData>(INITIAL_FORM_DATA);

  const fetchSchemes = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/schemes");
      const data = await res.json();

      const mapped = (data.data || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        thumbnail:
          s.thumbnail ||
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
        description: s.description || "",
        competencies: s.competencies || [],
        duration: s.duration || 3,
        participants: s.participants_count || 0,
        status: s.status || "active",
        level: s.level || "pemula",
      }));
      setSchemes(mapped);
    } catch (error) {
      console.error("Gagal menarik data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, []);

  const handleCreate = () => {
    setModalMode("create");
    setFormData(INITIAL_FORM_DATA);
    setShowModal(true);
  };

  const handleEdit = (scheme: Scheme) => {
    setModalMode("edit");
    setSelectedScheme(scheme);
    setFormData({
      name: scheme.name,
      thumbnail: scheme.thumbnail,
      description: scheme.description,
      competencies: scheme.competencies.join(", "), // Konversi Array ke String
      duration: scheme.duration,
      status: scheme.status,
      level: scheme.level,
    });
    setShowModal(true);
  };

  const handleView = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setShowViewModal(true);
  };

  const handleDelete = async (id: string | number) => {
    if (confirm("Apakah Anda yakin ingin menghapus skema ini?")) {
      try {
        const res = await apiFetch(`/api/schemes/${id}`, { method: "DELETE" });
        if (res.ok) {
          setSchemes((prev) => prev.filter((s) => s.id !== id));
        }
      } catch (e) {
        console.error("Gagal menghapus:", e);
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) return alert("Nama skema wajib diisi!");

    try {
      setIsSaving(true);

      // Konversi String ke Array
      const competenciesArray = formData.competencies
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      const payload = {
        name: formData.name,
        thumbnail: formData.thumbnail,
        description: formData.description,
        competencies: competenciesArray,
        duration: Number(formData.duration),
        level: formData.level,
        status: formData.status,
      };

      if (modalMode === "create") {
        const res = await apiFetch("/api/schemes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) fetchSchemes(); // Refresh list setelah create
      } else if (modalMode === "edit" && selectedScheme) {
        const res = await apiFetch(`/api/schemes/${selectedScheme.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          // Update state lokal untuk edit agar tidak perlu fetch ulang semua data
          setSchemes((prev) =>
            prev.map((s) =>
              s.id === selectedScheme.id
                ? {
                    ...s,
                    ...payload,
                    status: payload.status as Scheme["status"],
                    level: payload.level as Scheme["level"],
                  }
                : s,
            ),
          );
        }
      }

      setShowModal(false);
    } catch (error) {
      console.error("Gagal menyimpan:", error);
      alert("Terjadi kesalahan saat menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data skema...</p>
      </div>
    );
  }

  return (
    <div className="page-content space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="mb-2 text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Management Skema
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Kelola skema pelatihan dan sertifikasi
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Plus className="w-5 h-5" />
          Tambah Skema
        </button>
      </div>

      {/* Schemes Grid */}
      {schemes.length === 0 ? (
        <div className="text-center py-20 text-gray-500 bg-card rounded-xl border border-border">
          Belum ada skema yang ditambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {schemes.map((scheme) => (
            <div
              key={scheme.id}
              className="bg-card rounded-xl border border-border overflow-hidden flex flex-col"
            >
              {/* Thumbnail */}
              <div className="h-48 bg-muted shrink-0">
                <ImageWithFallback
                  src={scheme.thumbnail}
                  alt={scheme.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-1">
                <div className="flex-1 mb-4">
                  <h3
                    className="mb-2 line-clamp-2 text-lg font-bold"
                    style={{ color: "var(--text-primary)" }}
                    title={scheme.name}
                  >
                    {scheme.name}
                  </h3>
                  <p
                    className="text-sm line-clamp-2"
                    style={{ color: "var(--text-secondary)" }}
                    title={scheme.description}
                  >
                    {scheme.description || "Tidak ada deskripsi"}
                  </p>
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between py-4 border-t border-border shrink-0">
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Durasi: {scheme.duration} Bulan
                    </p>
                    <p
                      className="text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {scheme.participants} peserta
                    </p>
                  </div>
                  <span
                    className="px-3 py-1 rounded-lg text-xs font-medium capitalize"
                    style={{
                      backgroundColor:
                        scheme.status === "active"
                          ? "var(--success-light)"
                          : scheme.status === "draft"
                            ? "var(--warning-light)"
                            : "var(--error-light)",
                      color:
                        scheme.status === "active"
                          ? "var(--success)"
                          : scheme.status === "draft"
                            ? "var(--warning)"
                            : "var(--error)",
                    }}
                  >
                    {scheme.status}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleView(scheme)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors text-sm"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(scheme)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl transition-colors text-sm font-medium"
                    style={{
                      backgroundColor: "var(--primary-light)",
                      color: "var(--primary)",
                    }}
                  >
                    <Edit className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(scheme.id)}
                    className="px-4 py-2 rounded-xl border border-border hover:bg-red-50 transition-colors text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 md:p-8">
          <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
              <h2
                className="text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {modalMode === "create" ? "Tambah Skema Baru" : "Edit Skema"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                style={{ color: "var(--text-secondary)" }}
                disabled={isSaving}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Nama Skema *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: Frontend Web Development"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Thumbnail URL
                </label>
                <input
                  type="text"
                  value={formData.thumbnail}
                  onChange={(e) =>
                    setFormData({ ...formData, thumbnail: e.target.value })
                  }
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Deskripsi
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Masukkan deskripsi program skema..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Kompetensi (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={formData.competencies}
                  onChange={(e) =>
                    setFormData({ ...formData, competencies: e.target.value })
                  }
                  placeholder="HTML, CSS, ReactJS, Node.js"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Durasi (Bulan)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        duration: Number(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Level
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) =>
                      setFormData({ ...formData, level: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <option value="pemula">Pemula</option>
                    <option value="menengah">Menengah</option>
                    <option value="mahir">Mahir</option>
                  </select>
                </div>

                <div>
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end sticky bottom-0 bg-card rounded-b-xl">
              <button
                onClick={() => setShowModal(false)}
                disabled={isSaving}
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving
                  ? "Menyimpan..."
                  : modalMode === "create"
                    ? "Simpan Skema"
                    : "Update Skema"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedScheme && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 md:p-8">
          <div className="bg-card rounded-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* View Modal Content remains largely the same, just visually polished */}
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
              <h2
                className="text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Detail Skema
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                style={{ color: "var(--text-secondary)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="h-64 bg-muted rounded-xl overflow-hidden border border-border">
                <ImageWithFallback
                  src={selectedScheme.thumbnail}
                  alt={selectedScheme.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3
                  className="mb-3 text-2xl font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {selectedScheme.name}
                </h3>
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span
                    className="px-3 py-1 rounded-lg text-sm font-medium capitalize"
                    style={{
                      backgroundColor:
                        selectedScheme.status === "active"
                          ? "var(--success-light)"
                          : selectedScheme.status === "draft"
                            ? "var(--warning-light)"
                            : "var(--error-light)",
                      color:
                        selectedScheme.status === "active"
                          ? "var(--success)"
                          : selectedScheme.status === "draft"
                            ? "var(--warning)"
                            : "var(--error)",
                    }}
                  >
                    {selectedScheme.status}
                  </span>
                  <span
                    className="px-3 py-1 rounded-lg text-sm font-medium capitalize"
                    style={{
                      backgroundColor: "var(--primary-light)",
                      color: "var(--primary)",
                    }}
                  >
                    Level: {selectedScheme.level}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    ⏳ {selectedScheme.duration} Bulan
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    👥 {selectedScheme.participants} Peserta
                  </span>
                </div>
              </div>

              <div>
                <h4
                  className="mb-2 font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Deskripsi
                </h4>
                <p
                  className="leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {selectedScheme.description ||
                    "Tidak ada deskripsi tersedia."}
                </p>
              </div>

              <div>
                <h4
                  className="mb-3 font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Kompetensi Target
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedScheme.competencies.length > 0 ? (
                    selectedScheme.competencies.map((comp, index) => (
                      <div
                        key={index}
                        className="px-4 py-2 rounded-full font-medium text-sm border"
                        style={{
                          backgroundColor: "var(--primary-light)",
                          color: "var(--primary)",
                          borderColor: "var(--primary-light)",
                        }}
                      >
                        {comp}
                      </div>
                    ))
                  ) : (
                    <p
                      className="text-sm italic"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Belum ada data kompetensi.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end sticky bottom-0 bg-card rounded-b-xl">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors"
                style={{ color: "var(--text-primary)" }}
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  handleEdit(selectedScheme);
                }}
                className="px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                <Edit className="w-4 h-4" /> Edit Skema
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
