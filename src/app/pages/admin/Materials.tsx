import { useState, useEffect } from "react";
import {
  Upload,
  Eye,
  Trash2,
  Video,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Pencil,
  X,
  User,
  HelpCircle,
  Loader2,
} from "lucide-react";
import { HierarchySelector } from "../../components/HierarchySelector";
import { apiFetch } from "../../../utils/api";

interface Material {
  id: string | number;
  module_id: string;
  name: string;
  type: "video" | "document" | "quiz";
  url?: string;
  instructor: string;
  size: string;
  duration?: number;
  pages?: number;
  status: "draft" | "published" | "archived";
  uploadDate?: string;
}

interface Module {
  id: string;
  name: string;
  materials: Material[];
}

interface Section {
  id: string | number;
  title: string;
  modules?: Module[];
}

interface Scheme {
  id: string | number;
  name: string;
  sections?: Section[];
}

// Fungsi pembantu untuk mengubah link YouTube menjadi link Embed yang aman
const getYoutubeUrl = (url?: string) => {
  if (!url) return "";
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/,
  );
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const videoId = match ? match[1] : url; // Fallback ke url (mungkin sekadar ID)
  
  // Pastikan ID bersih
  const cleanId = videoId.replace(/[^a-zA-Z0-9_-]/g, "");
  
  if (!cleanId) return "";
  
  // Menambahkan parameter tambahan agar lolos pemutaran iframe
  return `https://www.youtube.com/embed/${cleanId}?rel=0&origin=${encodeURIComponent(origin)}`;
};

export function Materials() {
  const [showModal, setShowModal] = useState(false);
  const [selectedPath, setSelectedPath] = useState("");
  const [selectedModule, setSelectedModule] = useState("");

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);
  const [editMaterial, setEditMaterial] = useState<Material | null>(null);
  const [editFile, setEditFile] = useState<File | null>(null);

  // Upload Form States
  const [uploadName, setUploadName] = useState("");
  const [uploadInstructor, setUploadInstructor] = useState("");
  const [uploadType, setUploadType] = useState<"video" | "document" | "quiz">(
    "video",
  );
  const [uploadStatus, setUploadStatus] = useState<"draft" | "published">(
    "draft",
  );
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadVideoSource, setUploadVideoSource] = useState<
    "file" | "youtube"
  >("file");
  const [uploadYoutubeUrl, setUploadYoutubeUrl] = useState("");
  const [editVideoSource, setEditVideoSource] = useState<"file" | "youtube">(
    "file",
  );
  const [uploadDuration, setUploadDuration] = useState<number>(0);

  const fetchSchemes = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/schemes");
      const data = await res.json();
      setSchemes(data.data || []);
    } catch (error) {
      console.error("Gagal mengambil data skema:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, []);

  const learningPaths = schemes.map((s) => ({ id: s.id, name: s.name }));

  const currentScheme = schemes.find(
    (s) => String(s.id) === String(selectedPath),
  );
  const currentModules: Module[] = currentScheme
    ? (currentScheme.sections || [])
        .flatMap((sec) => sec.modules || [])
        .map((m: any) => ({
          id: String(m.id),
          name: m.title || m.name || "Modul Tanpa Judul",
          materials: m.materials || [],
        }))
    : [];

  const currentModule = currentModules.find((m) => m.id === selectedModule);
  const currentMaterials = currentModule ? currentModule.materials : [];

  const handleDelete = async (
    materialId: string | number,
    materialName: string,
  ) => {
    if (
      window.confirm(
        `Apakah Anda yakin ingin menghapus materi "${materialName}"?`,
      )
    ) {
      try {
        const res = await apiFetch(`/api/materials/${materialId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          fetchSchemes();
        }
      } catch (error) {
        console.error("Gagal menghapus materi:", error);
      }
    }
  };

  const handleUpload = async () => {
    if (!uploadName.trim() || !uploadInstructor.trim()) {
      alert("Mohon isi Judul Materi dan Nama Instruktur.");
      return;
    }
    if (uploadType === "video" && uploadVideoSource === "file" && !uploadFile) {
      alert("Mohon pilih file video yang akan diunggah.");
      return;
    }
    if (
      uploadType === "video" &&
      uploadVideoSource === "youtube" &&
      !uploadYoutubeUrl.trim()
    ) {
      alert("Mohon masukkan Link YouTube.");
      return;
    }
    if (uploadType === "document" && !uploadFile) {
      alert("Mohon pilih file dokumen yang akan diunggah.");
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        module_id: selectedModule,
        name: uploadName.trim(),
        instructor: uploadInstructor.trim(),
        type: uploadType,
        status: uploadStatus,
        size:
          uploadType === "video"
            ? "25 MB"
            : uploadType === "document"
              ? "2.5 MB"
              : "10 KB",
        duration: ["video", "quiz"].includes(uploadType)
          ? Number(uploadDuration)
          : 0,
        pages: uploadType === "document" ? 20 : undefined,
        url:
          uploadType === "video" && uploadVideoSource === "youtube"
            ? uploadYoutubeUrl.trim()
            : undefined,
      };

      const res = await apiFetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchSchemes();
        setUploadName("");
        setUploadInstructor("");
        setUploadFile(null);
        setUploadYoutubeUrl("");
        setUploadDuration(0);
        setUploadType("video");
        setUploadStatus("draft");
        setShowModal(false);
      } else {
        alert("Gagal mengunggah materi.");
      }
    } catch (error) {
      console.error("Error uploading material:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    if (
      !editMaterial ||
      !editMaterial.name.trim() ||
      !editMaterial.instructor.trim()
    ) {
      alert("Nama materi dan Instruktur tidak boleh kosong.");
      return;
    }
    if (
      editMaterial.type === "video" &&
      editVideoSource === "youtube" &&
      !editMaterial.url?.trim()
    ) {
      alert("Mohon masukkan Link YouTube.");
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        name: editMaterial.name.trim(),
        instructor: editMaterial.instructor.trim(),
        status: editMaterial.status,
        size: editFile
          ? editMaterial.type === "video"
            ? "42 MB (Baru)"
            : "4.5 MB (Baru)"
          : editMaterial.size,
        url:
          editMaterial.type === "video" && editVideoSource === "youtube"
            ? editMaterial.url?.trim()
            : null,
      };

      const res = await apiFetch(`/api/materials/${editMaterial.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchSchemes();
        setEditMaterial(null);
        setEditFile(null);
      } else {
        alert("Gagal memperbarui materi.");
      }
    } catch (error) {
      console.error("Error updating material:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data materi...</p>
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
            Management Materi
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Pilih Learning Path dan Modul untuk mengelola materi
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={!selectedModule}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Upload className="w-5 h-5" />
          Upload Materi
        </button>
      </div>

      {/* Hierarchy Selector */}
      <HierarchySelector
        levels={[
          {
            label: "Learning Path",
            options: learningPaths,
            selected: selectedPath,
            onSelect: (id) => {
              setSelectedPath(id);
              setSelectedModule("");
            },
          },
          {
            label: "Modul",
            options: currentModules.map((m) => ({
              ...m,
              count: m.materials?.length || 0,
            })),
            selected: selectedModule,
            onSelect: setSelectedModule,
          },
        ]}
      />

      {/* Alert jika belum pilih Path */}
      {!selectedPath && (
        <div className="bg-card p-12 rounded-xl border border-border text-center shadow-sm">
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--warning)" }}
          />
          <h3
            className="mb-2 text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Pilih Learning Path
          </h3>
          <p style={{ color: "var(--text-secondary)" }}>
            Silakan pilih Learning Path terlebih dahulu untuk melihat
            modul-modulnya
          </p>
        </div>
      )}

      {/* Alert jika belum pilih Modul */}
      {selectedPath && !selectedModule && (
        <div className="bg-card p-12 rounded-xl border border-border text-center shadow-sm">
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--warning)" }}
          />
          <h3
            className="mb-2 text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Pilih Modul
          </h3>
          <p style={{ color: "var(--text-secondary)" }}>
            Silakan pilih Modul untuk melihat dan mengelola materi di dalamnya
          </p>
        </div>
      )}

      {/* Materials Grid */}
      {selectedPath && selectedModule && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {currentMaterials.length > 0 ? (
            currentMaterials.map((material) => (
              <div
                key={material.id}
                className="bg-card p-6 rounded-xl border border-border shadow-sm flex flex-col justify-between"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor:
                        material.type === "video"
                          ? "#DBEAFE"
                          : material.type === "quiz"
                            ? "var(--warning-light)"
                            : "var(--error-light)",
                    }}
                  >
                    {material.type === "video" ? (
                      <Video className="w-6 h-6 text-blue-600" />
                    ) : material.type === "quiz" ? (
                      <HelpCircle
                        className="w-6 h-6"
                        style={{ color: "var(--warning)" }}
                      />
                    ) : (
                      <FileText
                        className="w-6 h-6"
                        style={{ color: "var(--error)" }}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="font-bold mb-1 truncate text-base"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {material.name}
                    </p>

                    <div
                      className="flex items-center gap-1.5 text-xs mb-1.5"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>
                        Instruktur:{" "}
                        <strong className="font-medium">
                          {material.instructor || "Tidak ada"}
                        </strong>
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-3 text-sm mb-3"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      <span>
                        {/* UPDATE: Logika Dinamis Untuk Size YouTube */}
                        {material.url && material.url.includes("youtu")
                          ? "Link Eksternal (YouTube)"
                          : material.size || "Tidak diketahui"}
                      </span>
                      {["video", "quiz"].includes(material.type) && (
                        <span>• {material.duration || 0} menit</span>
                      )}
                      {material.type === "document" && (
                        <span>• {material.pages || 0} halaman</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {material.status === "published" ? (
                        <span
                          className="px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1"
                          style={{
                            backgroundColor: "var(--success-light)",
                            color: "var(--success)",
                          }}
                        >
                          <CheckCircle className="w-3 h-3" /> Published
                        </span>
                      ) : material.status === "archived" ? (
                        <span
                          className="px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1"
                          style={{
                            backgroundColor: "var(--error-light)",
                            color: "var(--error)",
                          }}
                        >
                          <AlertCircle className="w-3 h-3" /> Archived
                        </span>
                      ) : (
                        <span
                          className="px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1"
                          style={{
                            backgroundColor: "var(--warning-light)",
                            color: "var(--warning)",
                          }}
                        >
                          <Clock className="w-3 h-3" /> Draft
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => setPreviewMaterial(material)}
                      className="p-2 rounded-lg hover:bg-muted text-gray-500 transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditMaterial(material);
                        setEditVideoSource(material.url ? "youtube" : "file");
                      }}
                      className="p-2 rounded-lg hover:bg-muted text-gray-500 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(material.id, material.name)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* UPDATE: Player Inline (Menampilkan Frame YouTube jika URL ada) */}
                {material.type === "video" && (
                  <div className="mt-4 bg-black rounded-xl aspect-video flex items-center justify-center overflow-hidden">
                    {material.url ? (
                      <iframe
                        className="w-full h-full"
                        src={getYoutubeUrl(material.url)}
                        title="Video Preview"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      ></iframe>
                    ) : (
                      <div className="text-white text-center">
                        <Video className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p className="text-xs opacity-75">
                          Tidak ada link video
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="lg:col-span-2 bg-card p-12 rounded-xl border border-border text-center shadow-sm">
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <h3
                className="mb-2 text-lg font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Belum Ada Materi
              </h3>
              <p
                className="mb-4 text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                Modul ini belum memiliki materi. Silakan unggah materi pertama
                Anda.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors text-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                Upload Materi
              </button>
            </div>
          )}
        </div>
      )}

      {/* --- MODAL UPLOAD MATERI --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
              <h2
                className="text-xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Upload Materi Baru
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
                  Judul Materi *
                </label>
                <input
                  type="text"
                  placeholder="Masukkan judul materi..."
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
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
                  Nama Instruktur *
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama instruktur..."
                  value={uploadInstructor}
                  onChange={(e) => setUploadInstructor(e.target.value)}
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
                  Jenis Materi
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["video", "document", "quiz"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setUploadType(type)}
                      className={`p-4 rounded-xl border-2 transition-colors flex flex-col items-center justify-center ${uploadType === type ? "bg-muted/50" : "hover:bg-muted/30"}`}
                      style={{
                        borderColor:
                          uploadType === type
                            ? "var(--primary)"
                            : "var(--border)",
                      }}
                    >
                      {type === "video" && (
                        <Video className="w-6 h-6 mb-1 text-blue-500" />
                      )}
                      {type === "document" && (
                        <FileText className="w-6 h-6 mb-1 text-red-500" />
                      )}
                      {type === "quiz" && (
                        <HelpCircle className="w-6 h-6 mb-1 text-amber-500" />
                      )}
                      <span
                        className="font-medium text-sm capitalize"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {type}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {["video", "quiz"].includes(uploadType) && (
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
                    placeholder="Contoh: 30"
                    value={uploadDuration || ""}
                    onChange={(e) =>
                      setUploadDuration(parseInt(e.target.value, 10) || 0)
                    }
                    className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              )}

              {uploadType !== "quiz" && (
                <div>
                  {uploadType === "video" && (
                    <div className="mb-3">
                      <label
                        className="block text-sm mb-2 font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        Sumber Video:
                      </label>
                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer text-sm">
                          <input
                            type="radio"
                            name="uploadVideoSource"
                            value="file"
                            checked={uploadVideoSource === "file"}
                            onChange={() => setUploadVideoSource("file")}
                          />
                          <span style={{ color: "var(--text-primary)" }}>
                            Upload File
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm">
                          <input
                            type="radio"
                            name="uploadVideoSource"
                            value="youtube"
                            checked={uploadVideoSource === "youtube"}
                            onChange={() => setUploadVideoSource("youtube")}
                          />
                          <span style={{ color: "var(--text-primary)" }}>
                            Link YouTube
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  {uploadType !== "video" || uploadVideoSource === "file" ? (
                    <label
                      className="border-2 border-dashed rounded-xl p-6 text-center block cursor-pointer hover:bg-muted/50 transition-colors"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <input
                        type="file"
                        className="hidden"
                        accept={
                          uploadType === "video"
                            ? "video/mp4,video/quicktime"
                            : "application/pdf,application/msword"
                        }
                        onChange={(e) =>
                          setUploadFile(e.target.files?.[0] || null)
                        }
                      />
                      <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p
                        className="text-sm font-medium mb-1"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {uploadFile
                          ? uploadFile.name
                          : "Klik untuk memilih file"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {uploadType === "video"
                          ? "Format MP4, MOV"
                          : "Format PDF, DOC"}
                      </p>
                    </label>
                  ) : (
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={uploadYoutubeUrl}
                      onChange={(e) => setUploadYoutubeUrl(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                      style={{
                        backgroundColor: "var(--input-background)",
                        color: "var(--text-primary)",
                      }}
                    />
                  )}
                </div>
              )}

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Status Publikasi
                </label>
                <select
                  value={uploadStatus}
                  onChange={(e) =>
                    setUploadStatus(e.target.value as "draft" | "published")
                  }
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end sticky bottom-0 bg-card z-10">
              <button
                onClick={() => setShowModal(false)}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleUpload}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving ? "Mengunggah..." : "Upload Materi"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL EDIT MATERI --- */}
      {editMaterial && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
              <h2
                className="text-xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Edit Materi
              </h2>
              <button
                onClick={() => {
                  setEditMaterial(null);
                  setEditFile(null);
                }}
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
                  Nama Materi *
                </label>
                <input
                  type="text"
                  value={editMaterial.name}
                  onChange={(e) =>
                    setEditMaterial({ ...editMaterial, name: e.target.value })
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
                  Nama Instruktur *
                </label>
                <input
                  type="text"
                  value={editMaterial.instructor}
                  onChange={(e) =>
                    setEditMaterial({
                      ...editMaterial,
                      instructor: e.target.value,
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
                {editMaterial.type === "video" ? (
                  <div className="mb-3">
                    <label
                      className="block text-sm mb-2 font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Sumber Video:
                    </label>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="radio"
                          name="editVideoSource"
                          value="file"
                          checked={editVideoSource === "file"}
                          onChange={() => setEditVideoSource("file")}
                        />
                        <span style={{ color: "var(--text-primary)" }}>
                          Upload File
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="radio"
                          name="editVideoSource"
                          value="youtube"
                          checked={editVideoSource === "youtube"}
                          onChange={() => setEditVideoSource("youtube")}
                        />
                        <span style={{ color: "var(--text-primary)" }}>
                          Link YouTube
                        </span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Ganti File ({editMaterial.type.toUpperCase()})
                  </label>
                )}

                {editMaterial.type !== "video" || editVideoSource === "file" ? (
                  <label
                    className="border-2 border-dashed rounded-xl p-6 text-center block cursor-pointer hover:bg-muted/50 transition-colors"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                    />
                    <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p
                      className="text-sm font-medium mb-1"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {editFile
                        ? `File baru: ${editFile.name}`
                        : "Klik untuk memilih file pengganti"}
                    </p>
                    <p className="text-xs text-gray-400">
                      Biarkan kosong jika tidak ingin mengganti file lama
                    </p>
                  </label>
                ) : (
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={editMaterial.url || ""}
                    onChange={(e) =>
                      setEditMaterial({ ...editMaterial, url: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
                )}
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Status Publikasi
                </label>
                <select
                  value={editMaterial.status}
                  onChange={(e) =>
                    setEditMaterial({
                      ...editMaterial,
                      status: e.target.value as any,
                    })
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

            <div className="p-6 border-t border-border flex gap-3 justify-end sticky bottom-0 bg-card z-10">
              <button
                onClick={() => {
                  setEditMaterial(null);
                  setEditFile(null);
                }}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL PREVIEW MATERI --- */}
      {previewMaterial && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between bg-card">
              <div className="flex items-center gap-3">
                {previewMaterial.type === "video" ? (
                  <Video className="w-5 h-5 text-blue-500" />
                ) : previewMaterial.type === "quiz" ? (
                  <HelpCircle className="w-5 h-5 text-amber-500" />
                ) : (
                  <FileText className="w-5 h-5 text-red-500" />
                )}
                <h3
                  className="font-medium truncate text-sm"
                  style={{ color: "var(--text-primary)" }}
                >
                  Preview: {previewMaterial.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewMaterial(null)}
                className="p-2 rounded-lg hover:bg-muted text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-muted/30 flex items-center justify-center min-h-[400px]">
              {/* UPDATE: Player Modal Preview YouTube */}
              {previewMaterial.type === "video" ? (
                <div className="w-full max-w-3xl aspect-video bg-black rounded-lg flex flex-col items-center justify-center shadow-lg overflow-hidden">
                  {previewMaterial.url ? (
                    <iframe
                      className="w-full h-full"
                      src={getYoutubeUrl(previewMaterial.url)}
                      title="Video Preview"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    ></iframe>
                  ) : (
                    <>
                      <Video className="w-16 h-16 text-white/50 mb-4" />
                      <p className="text-white/70 font-medium">
                        Tidak ada link video
                      </p>
                      <p className="text-white/40 text-xs mt-2">
                        {previewMaterial.name}
                      </p>
                    </>
                  )}
                </div>
              ) : previewMaterial.type === "quiz" ? (
                <div className="w-full max-w-2xl h-[400px] bg-white rounded-lg shadow-lg flex flex-col items-center justify-center border border-border">
                  <HelpCircle className="w-16 h-16 text-amber-400 mb-4" />
                  <p className="text-gray-600 font-medium">Quiz Placeholder</p>
                  <p className="text-gray-400 text-sm mt-2">
                    {previewMaterial.duration || 0} menit
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-2xl h-[500px] bg-white rounded-lg shadow-lg flex flex-col items-center justify-center border border-border">
                  <FileText className="w-16 h-16 text-red-400 mb-4" />
                  <p className="text-gray-600 font-medium">
                    Document Viewer Placeholder
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    {previewMaterial.pages || 0} Halaman
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
