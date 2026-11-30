import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Eye, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../../utils/api";

interface Training {
  id: string | number;
  name: string;
  description: string;
  instructor: string;
  location: string;
  objectives: string[];
  rules: string[];
  certificateRequirements: string[];
  scheme: string;
  status: string;
}

interface Scheme {
  id: string | number;
  name: string;
  description?: string;
  competencies?: string[];
}

// --- SUB-KOMPONEN UNTUK LIST YANG BISA DI-EXPAND ---
function ExpandableList({
  items,
  dotColor,
}: {
  items: string[];
  dotColor: string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxItems = 3;
  const showToggle = items.length > maxItems;
  const displayedItems = isExpanded ? items : items.slice(0, maxItems);

  if (items.length === 0) {
    return <p className="text-sm italic text-gray-400">Tidak ada data.</p>;
  }

  return (
    <div className="flex flex-col h-full">
      <ul className="space-y-2.5 flex-1">
        {displayedItems.map((item, index) => (
          <li key={index} className="text-sm flex items-start gap-2.5">
            <span
              className="shrink-0 mt-0.5 text-lg leading-none"
              style={{ color: dotColor }}
            >
              •
            </span>
            <span
              style={{ color: "var(--text-secondary)" }}
              className="leading-relaxed"
            >
              {item}
            </span>
          </li>
        ))}
      </ul>
      {showToggle && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-4 text-sm font-medium text-left hover:underline w-fit transition-colors"
          style={{ color: "var(--primary)" }}
        >
          {isExpanded
            ? "Tampilkan lebih sedikit"
            : `Lihat ${items.length - maxItems} lainnya...`}
        </button>
      )}
    </div>
  );
}

export function Training() {
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(
    null,
  );

  const [trainings, setTrainings] = useState<Training[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [trainingRes, schemeRes] = await Promise.all([
        apiFetch("/api/trainings"),
        apiFetch("/api/schemes"),
      ]);

      const trainingJson = await trainingRes.json();
      const schemeJson = await schemeRes.json();

      const schemesList: Scheme[] = schemeJson.data || [];
      setSchemes(schemesList);

      const mappedTrainings: Training[] = (trainingJson.data || []).map((t: any) => {
        let objectives: string[] = [];
        if (Array.isArray(t.objectives)) {
          objectives = t.objectives;
        } else if (typeof t.objectives === "string") {
          try {
            const parsed = JSON.parse(t.objectives);
            objectives = Array.isArray(parsed) ? parsed : [t.objectives];
          } catch {
            objectives = t.objectives.split("\n").filter(Boolean);
          }
        }
        if (!objectives || objectives.length === 0) {
          objectives = [
            "Memahami fundamental materi",
            "Praktik langsung studi kasus",
            "Evaluasi mandiri",
          ];
        }

        let rules: string[] = [];
        if (Array.isArray(t.rules)) {
          rules = t.rules;
        } else if (typeof t.rules === "string") {
          try {
            const parsed = JSON.parse(t.rules);
            rules = Array.isArray(parsed) ? parsed : [t.rules];
          } catch {
            rules = t.rules.split("\n").filter(Boolean);
          }
        }
        if (!rules || rules.length === 0) {
          rules = ["Hadir minimal 80%", "Mengerjakan tugas tepat waktu"];
        }

        const rawCert = t.certificate_requirements || t.certificateRequirements;
        let certificateRequirements: string[] = [];
        if (Array.isArray(rawCert)) {
          certificateRequirements = rawCert;
        } else if (typeof rawCert === "string") {
          try {
            const parsed = JSON.parse(rawCert);
            certificateRequirements = Array.isArray(parsed) ? parsed : [rawCert];
          } catch {
            certificateRequirements = rawCert.split("\n").filter(Boolean);
          }
        }
        if (!certificateRequirements || certificateRequirements.length === 0) {
          certificateRequirements = [
            "Menyelesaikan seluruh modul",
            "Lulus ujian akhir",
          ];
        }

        // Hubungkan skema jika nama atau id cocok
        const matchedScheme = schemesList.find(
          (s) => s.name === t.scheme || s.name === t.title
        );

        return {
          id: t.id,
          name: t.title || "Tanpa Judul",
          description:
            t.description ||
            matchedScheme?.description ||
            (t.instructor
              ? `Instruktur: ${t.instructor} (${t.location || "Online"})`
              : "Pelatihan Reguler"),
          instructor: t.instructor || "Admin",
          location: t.location || "Online",
          objectives,
          rules,
          certificateRequirements,
          scheme: t.scheme || matchedScheme?.name || "General",
          status: t.status || "scheduled",
        };
      });

      setTrainings(mappedTrainings);
    } catch (error) {
      console.error("Gagal mengambil data:", error);
      toast.error("Gagal memuat data pelatihan");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    scheme: "",
    objectives: "",
    rules: "",
    certificateRequirements: "",
  });

  const handleCreate = () => {
    setModalMode("create");
    setSelectedTraining(null);
    const initialScheme = schemes[0]?.name || "General";
    const initialSchemeObj = schemes.find((s) => s.name === initialScheme);

    setFormData({
      name: "",
      description: initialSchemeObj?.description || "",
      scheme: initialScheme,
      objectives:
        "Memahami fundamental kompetensi\nMenguasai tools teknis\nSiap kerja",
      rules:
        "Hadir minimal 80% dari total sesi\nMengerjakan semua tugas\nLulus semua quiz",
      certificateRequirements:
        "Menyelesaikan seluruh modul\nLulus quiz 100%\nProject akhir approved",
    });
    setShowModal(true);
  };

  const handleEdit = (training: Training) => {
    setModalMode("edit");
    setSelectedTraining(training);

    setFormData({
      name: training.name,
      description: training.description,
      scheme: training.scheme || schemes[0]?.name || "General",
      objectives: training.objectives.join("\n"),
      rules: training.rules.join("\n"),
      certificateRequirements: training.certificateRequirements.join("\n"),
    });
    setShowModal(true);
  };

  // Saat skema di dropdown diganti, otomatis tawarkan deskripsi bawaan skema
  const handleSchemeChange = (schemeName: string) => {
    const selectedSchemeObj = schemes.find((s) => s.name === schemeName);
    setFormData((prev) => ({
      ...prev,
      scheme: schemeName,
      description: selectedSchemeObj?.description || prev.description,
    }));
  };

  const handleView = (training: Training) => {
    setSelectedTraining(training);
    setShowViewModal(true);
  };

  const handleDelete = async (id: string | number) => {
    if (confirm("Apakah Anda yakin ingin menghapus pelatihan ini?")) {
      try {
        const res = await apiFetch(`/api/trainings/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setTrainings((prev) => prev.filter((t) => t.id !== id));
          toast.success("Pelatihan berhasil dihapus");
        } else {
          toast.error("Gagal menghapus pelatihan");
        }
      } catch (e) {
        console.error("Gagal menghapus:", e);
        toast.error("Terjadi kesalahan saat menghapus pelatihan");
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Nama pelatihan wajib diisi!");
      return;
    }

    try {
      setIsSaving(true);
      const objectivesArray = formData.objectives
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const rulesArray = formData.rules
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const certRequirementsArray = formData.certificateRequirements
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: formData.name.trim(),
        description: formData.description.trim(),
        scheme: formData.scheme || "General",
        objectives: objectivesArray,
        rules: rulesArray,
        certificateRequirements: certRequirementsArray,
        instructor: selectedTraining?.instructor || "Admin",
        training_date: new Date().toISOString(),
        training_time: "09:00",
        location: selectedTraining?.location || "Online",
        participants_limit: 30,
        status: selectedTraining?.status || "scheduled",
      };

      if (modalMode === "create") {
        const res = await apiFetch("/api/trainings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          toast.success("Pelatihan berhasil ditambahkan!");
          await fetchData();
          setShowModal(false);
        } else {
          const err = await res.json().catch(() => ({}));
          toast.error(err.error || "Gagal membuat pelatihan");
        }
      } else if (selectedTraining) {
        const res = await apiFetch(`/api/trainings/${selectedTraining.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          toast.success("Pelatihan berhasil diperbarui!");
          await fetchData();
          setShowModal(false);
        } else {
          const err = await res.json().catch(() => ({}));
          toast.error(err.error || "Gagal memperbarui pelatihan");
        }
      }
    } catch (e) {
      console.error("Gagal menyimpan:", e);
      toast.error("Terjadi kesalahan saat menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data pelatihan...</p>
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
            Management Pelatihan
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Kelola informasi dan ketentuan pelatihan
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors shadow-sm hover:opacity-90"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Plus className="w-5 h-5" />
          Tambah Pelatihan
        </button>
      </div>

      {/* Trainings List */}
      {trainings.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border text-gray-500">
          Belum ada jadwal pelatihan yang tersedia.
        </div>
      ) : (
        <div className="space-y-6">
          {trainings.map((training) => (
            <div
              key={training.id}
              className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Top Section */}
              <div className="flex flex-col lg:flex-row items-start justify-between mb-6 gap-4">
                <div className="flex-1">
                  <h3
                    className="mb-3 text-xl font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {training.name}
                  </h3>
                  <p
                    className="text-sm mb-4 leading-relaxed max-w-4xl"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {training.description}
                  </p>
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                    style={{
                      backgroundColor: "var(--primary-light)",
                      color: "var(--primary)",
                    }}
                  >
                    <span>Skema:</span>
                    <span>{training.scheme}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleView(training)}
                    className="p-2.5 rounded-xl transition-colors border border-border hover:bg-muted text-gray-500"
                    title="Lihat Detail"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleEdit(training)}
                    className="p-2.5 rounded-xl transition-colors border border-border hover:bg-muted text-gray-500"
                    title="Edit"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(training.id)}
                    className="p-2.5 rounded-xl transition-colors border border-border hover:bg-red-50 text-red-500"
                    title="Hapus"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Detail Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-border">
                <div>
                  <h4
                    className="text-base font-semibold mb-4"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Tujuan Pembelajaran
                  </h4>
                  <ExpandableList
                    items={training.objectives}
                    dotColor="var(--primary)"
                  />
                </div>
                <div>
                  <h4
                    className="text-base font-semibold mb-4"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Aturan Pelatihan
                  </h4>
                  <ExpandableList
                    items={training.rules}
                    dotColor="var(--warning)"
                  />
                </div>
                <div>
                  <h4
                    className="text-base font-semibold mb-4"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Persyaratan Sertifikat
                  </h4>
                  <ExpandableList
                    items={training.certificateRequirements}
                    dotColor="var(--success)"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-8">
          <div className="bg-card rounded-2xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-card z-10 p-6 border-b border-border flex items-center justify-between">
              <h2
                className="text-xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {modalMode === "create"
                  ? "Tambah Pelatihan Baru"
                  : "Edit Pelatihan"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-muted text-gray-400"
                disabled={isSaving}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Nama Pelatihan */}
              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Nama Pelatihan
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Masukkan nama pelatihan..."
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {/* Pilih Skema */}
              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Pilih Skema
                </label>
                <select
                  value={formData.scheme}
                  onChange={(e) => handleSchemeChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm cursor-pointer"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                >
                  <option value="General">General</option>
                  {schemes.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  {/* Cadangan jika skema yang ada sebelumnya tidak terdaftar di schemes */}
                  {formData.scheme &&
                    formData.scheme !== "General" &&
                    !schemes.some((s) => s.name === formData.scheme) && (
                      <option value={formData.scheme}>
                        {formData.scheme}
                      </option>
                    )}
                </select>
                <p className="text-xs mt-1.5" style={{ color: "var(--text-tertiary)" }}>
                  Memilih skema akan secara otomatis menyesuaikan deskripsi sesuai skema tersebut (tetap dapat disesuaikan).
                </p>
              </div>

              {/* Deskripsi */}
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
                  placeholder="Masukkan deskripsi pelatihan..."
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm resize-none"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {/* Ketentuan Tambahan (Tujuan, Aturan, Persyaratan) */}
              <div className="border-t border-border pt-6 space-y-4">
                <h3
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Ketentuan Tambahan (Pisahkan tiap poin dengan baris baru / Enter)
                </h3>

                <div>
                  <label
                    className="block text-xs mb-1.5 font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Tujuan Pembelajaran
                  </label>
                  <textarea
                    rows={3}
                    value={formData.objectives}
                    onChange={(e) =>
                      setFormData({ ...formData, objectives: e.target.value })
                    }
                    placeholder="Contoh:&#10;Memahami fundamental kompetensi&#10;Menguasai tools teknis"
                    className="w-full px-4 py-2.5 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm resize-none"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs mb-1.5 font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Aturan Pelatihan
                  </label>
                  <textarea
                    rows={3}
                    value={formData.rules}
                    onChange={(e) =>
                      setFormData({ ...formData, rules: e.target.value })
                    }
                    placeholder="Contoh:&#10;Hadir minimal 80% dari total sesi&#10;Mengerjakan semua tugas"
                    className="w-full px-4 py-2.5 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm resize-none"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs mb-1.5 font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Persyaratan Sertifikat
                  </label>
                  <textarea
                    rows={3}
                    value={formData.certificateRequirements}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        certificateRequirements: e.target.value,
                      })
                    }
                    placeholder="Contoh:&#10;Menyelesaikan seluruh modul&#10;Lulus quiz 100%"
                    className="w-full px-4 py-2.5 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm resize-none"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-card p-6 border-t border-border flex gap-3 justify-end rounded-b-2xl">
              <button
                onClick={() => setShowModal(false)}
                disabled={isSaving}
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted disabled:opacity-50"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-6 py-3 rounded-xl font-medium transition-colors hover:opacity-90 flex items-center gap-2"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving
                  ? "Menyimpan..."
                  : modalMode === "create"
                    ? "Simpan Pelatihan"
                    : "Update Pelatihan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedTraining && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-8">
          <div className="bg-card rounded-2xl border border-border max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-card z-10 p-6 border-b border-border flex items-center justify-between">
              <h2
                className="text-xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Detail Pelatihan
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 rounded-xl hover:bg-muted text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              <div>
                <h3
                  className="mb-3 text-3xl font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {selectedTraining.name}
                </h3>
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                  style={{
                    backgroundColor: "var(--primary-light)",
                    color: "var(--primary)",
                  }}
                >
                  <span>Skema:</span>
                  <span>{selectedTraining.scheme}</span>
                </div>
              </div>

              <div>
                <h4
                  className="mb-3 text-lg font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Deskripsi
                </h4>
                <p
                  style={{ color: "var(--text-secondary)" }}
                  className="leading-relaxed"
                >
                  {selectedTraining.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-muted/50 p-6 md:p-8 rounded-2xl border border-border">
                <div>
                  <h4
                    className="font-semibold mb-4 text-base"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Tujuan Pembelajaran
                  </h4>
                  <ul className="space-y-3">
                    {selectedTraining.objectives.map((obj, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-relaxed text-secondary"
                      >
                        <span className="text-primary">•</span>{" "}
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4
                    className="font-semibold mb-4 text-base"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Aturan Pelatihan
                  </h4>
                  <ul className="space-y-3">
                    {selectedTraining.rules.map((rule, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-relaxed text-secondary"
                      >
                        <span className="text-warning">•</span>{" "}
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4
                    className="font-semibold mb-4 text-base"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Persyaratan Sertifikat
                  </h4>
                  <ul className="space-y-3">
                    {selectedTraining.certificateRequirements.map((req, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-relaxed text-secondary"
                      >
                        <span className="text-success">•</span>{" "}
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-card p-6 border-t border-border flex gap-3 justify-end rounded-b-2xl">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted"
                style={{ color: "var(--text-primary)" }}
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  handleEdit(selectedTraining);
                }}
                className="px-6 py-3 rounded-xl font-medium transition-colors hover:opacity-90 shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                Edit Pelatihan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
