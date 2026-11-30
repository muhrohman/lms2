import { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Circle,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { HierarchySelector } from "../../components/HierarchySelector";
import { apiFetch } from "../../../utils/api";

// CLEAN CODE: Ubah id menjadi string agar sinkron dengan backend
interface Module {
  id: string;
  title: string;
  description: string;
  duration: number;
  status: string;
  has_quiz: boolean;
  order_num: number;
  section_topic_key?: string;
}

interface LearningPathSection {
  id: string | number;
  topic_key?: string;
  title: string;
}

export function Modules() {
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [selectedPath, setSelectedPath] = useState("");

  const [learningPaths, setLearningPaths] = useState<LearningPathSection[]>([]);
  const [modulesData, setModulesData] = useState<{ [key: string]: Module[] }>(
    {},
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [sectionRes, moduleRes] = await Promise.all([
        apiFetch("/api/sections"),
        apiFetch("/api/modules"),
      ]);

      const sectionData = await sectionRes.json();
      const moduleData = await moduleRes.json();

      const sectionsList = Array.isArray(sectionData)
        ? sectionData
        : sectionData.data || [];
      const modulesList = Array.isArray(moduleData)
        ? moduleData
        : moduleData.data || [];

      setLearningPaths(sectionsList);

      const grouped = modulesList.reduce(
        (acc: { [key: string]: Module[] }, item: any) => {
          const key = item.section_topic_key || String(item.id);
          if (!acc[key]) acc[key] = [];
          acc[key].push({
            id: String(item.id),
            title: item.title,
            description: item.description || "",
            duration: item.duration || 0,
            status: item.status || "draft",
            has_quiz: Boolean(item.has_quiz),
            order_num: item.order_num || 1,
            section_topic_key: item.section_topic_key,
          });
          return acc;
        },
        {},
      );

      // Urutkan berdasarkan order_num
      Object.keys(grouped).forEach((key) => {
        grouped[key].sort((a, b) => a.order_num - b.order_num);
      });

      setModulesData(grouped);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: 0,
    status: "draft",
  });

  const handleCreate = () => {
    setModalMode("create");
    setFormData({ title: "", description: "", duration: 0, status: "draft" });
    setShowModal(true);
  };

  const handleEdit = (module: Module) => {
    setModalMode("edit");
    setSelectedModule(module);
    setFormData({
      title: module.title,
      description: module.description,
      duration: module.duration,
      status: module.status,
    });
    setShowModal(true);
  };

  const handleView = (module: Module) => {
    setSelectedModule(module);
    setShowViewModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus modul ini?")) {
      try {
        const res = await apiFetch(`/api/modules/${id}`, { method: "DELETE" });
        if (res.ok) fetchData();
      } catch (error) {
        console.error("Error deleting module:", error);
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      alert("Nama modul wajib diisi!");
      return;
    }

    const currentModules = modulesData[selectedPath] || [];
    try {
      setIsSaving(true);
      if (modalMode === "create") {
        const payload = {
          title: formData.title.trim(),
          description: formData.description,
          duration: Number(formData.duration),
          status: formData.status,
          has_quiz: false,
          order_num: currentModules.length + 1,
          section_topic_key: selectedPath,
        };
        const res = await apiFetch("/api/modules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) fetchData();
      } else if (selectedModule) {
        const payload = {
          title: formData.title.trim(),
          description: formData.description,
          duration: Number(formData.duration),
          status: formData.status,
          section_topic_key: selectedPath,
        };
        const res = await apiFetch(`/api/modules/${selectedModule.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) fetchData();
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving module:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "published") {
      return (
        <span
          className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1 w-fit"
          style={{
            backgroundColor: "var(--success-light)",
            color: "var(--success)",
          }}
        >
          <CheckCircle className="w-3 h-3" /> Published
        </span>
      );
    }
    if (status === "archived") {
      return (
        <span
          className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1 w-fit"
          style={{
            backgroundColor: "var(--error-light)",
            color: "var(--error)",
          }}
        >
          <AlertCircle className="w-3 h-3" /> Archived
        </span>
      );
    }
    return (
      <span
        className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1 w-fit"
        style={{
          backgroundColor: "var(--warning-light)",
          color: "var(--warning)",
        }}
      >
        <Circle className="w-3 h-3" /> Draft
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data modul...</p>
      </div>
    );
  }

  const currentPathModules = modulesData[selectedPath] || [];

  return (
    <div className="page-content space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="mb-2 text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Management Modul
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Pilih Learning Path untuk mengelola modul-modulnya
          </p>
        </div>
        <button
          onClick={handleCreate}
          disabled={!selectedPath}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Plus className="w-5 h-5" />
          Tambah Modul
        </button>
      </div>

      {/* Hierarchy Selector */}
      <HierarchySelector
        levels={[
          {
            label: "Learning Path",
            options: learningPaths.map((path) => {
              const pathKey = String(path.topic_key || path.id);
              return {
                id: pathKey,
                name: path.title,
                count: modulesData[pathKey]?.length || 0,
              };
            }),
            selected: selectedPath,
            onSelect: setSelectedPath,
          },
        ]}
      />

      {/* Empty State */}
      {!selectedPath && (
        <div className="bg-card p-12 rounded-xl border border-border text-center">
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--warning)" }}
          />
          <h3
            className="mb-2 text-lg font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Pilih Learning Path
          </h3>
          <p style={{ color: "var(--text-secondary)" }}>
            Silakan pilih Learning Path terlebih dahulu untuk melihat dan
            mengelola modul-modulnya
          </p>
        </div>
      )}

      {/* Modules Table */}
      {selectedPath && (
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--muted)",
                  }}
                >
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Urutan
                  </th>
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Nama Modul
                  </th>
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Durasi
                  </th>
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Status
                  </th>
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Quiz
                  </th>
                  <th
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPathModules.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center p-8 text-gray-500 italic"
                    >
                      Belum ada modul pada learning path ini.
                    </td>
                  </tr>
                ) : (
                  currentPathModules.map((module) => (
                    <tr
                      key={module.id}
                      className="border-b hover:bg-muted/50 transition-colors"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="p-4">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold"
                          style={{
                            backgroundColor: "var(--primary-light)",
                            color: "var(--primary)",
                          }}
                        >
                          {module.order_num}
                        </div>
                      </td>
                      <td className="p-4">
                        <p
                          className="font-medium"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {module.title}
                        </p>
                      </td>
                      <td className="p-4">
                        <p
                          className="text-sm"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {module.duration} menit
                        </p>
                      </td>
                      <td className="p-4">{getStatusBadge(module.status)}</td>
                      <td className="p-4">
                        {module.has_quiz ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{
                              backgroundColor: "var(--success-light)",
                              color: "var(--success)",
                            }}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Ada
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: "var(--error-light)",
                              color: "var(--error)",
                            }}
                          >
                            <Circle className="w-3.5 h-3.5" />
                            Belum ada
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleView(module)}
                            className="p-2 rounded-lg hover:bg-muted text-gray-500"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(module)}
                            className="p-2 rounded-lg hover:bg-muted text-gray-500"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(module.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-2xl w-full shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2
                className="text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {modalMode === "create" ? "Tambah Modul Baru" : "Edit Modul"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-muted text-gray-400"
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
                  Learning Path
                </label>
                <input
                  type="text"
                  value={
                    learningPaths.find(
                      (p) => String(p.topic_key || p.id) === selectedPath,
                    )?.title || ""
                  }
                  disabled
                  className="w-full px-4 py-3 rounded-xl border border-input-border text-sm"
                  style={{
                    backgroundColor: "var(--muted)",
                    color: "var(--text-secondary)",
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Nama Modul *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Contoh: Pengenalan State Management"
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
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
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Masukkan deskripsi modul..."
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary resize-none text-sm"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        duration: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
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
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end bg-muted/30">
              <button
                onClick={() => setShowModal(false)}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving
                  ? "Menyimpan..."
                  : modalMode === "create"
                    ? "Simpan Modul"
                    : "Update Modul"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedModule && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-2xl w-full shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2
                className="text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Detail Modul
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 rounded-lg hover:bg-muted text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3
                  className="mb-2 text-xl font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {selectedModule.title}
                </h3>
                <p
                  className="leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {selectedModule.description || "Tidak ada deskripsi."}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 bg-muted/50 p-4 rounded-xl border border-border">
                <div>
                  <p className="text-xs mb-1 text-gray-500">Durasi</p>
                  <p
                    className="font-semibold text-sm"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {selectedModule.duration} menit
                  </p>
                </div>
                <div>
                  <p className="text-xs mb-1 text-gray-500">Status</p>
                  {getStatusBadge(selectedModule.status)}
                </div>
                <div>
                  <p className="text-xs mb-1 text-gray-500">Quiz</p>
                  <p
                    className="font-semibold text-sm"
                    style={{
                      color: selectedModule.has_quiz
                        ? "var(--success)"
                        : "var(--error)",
                    }}
                  >
                    {selectedModule.has_quiz ? "Ada (Tersedia)" : "Belum ada"}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end bg-muted/30">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  handleEdit(selectedModule);
                }}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                Edit Modul
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
