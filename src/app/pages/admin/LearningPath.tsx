import { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { HierarchySelector } from "../../components/HierarchySelector";
import { apiFetch } from "../../../utils/api";

// CLEAN CODE: Definisikan Interface yang jelas
interface PathItem {
  id: number;
  title: string;
  modules: number;
  order: number;
  schemeId?: string;
}

interface Scheme {
  id: string | number;
  name: string;
}

interface DraggablePathItemProps {
  item: PathItem;
  index: number;
  moveItem: (from: number, to: number) => void;
  onEdit: (item: PathItem) => void;
  onDelete: (id: number) => void;
}

function DraggablePathItem({
  item,
  index,
  moveItem,
  onEdit,
  onDelete,
}: DraggablePathItemProps) {
  const [{ isDragging }, drag] = useDrag({
    type: "path-item",
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: "path-item",
    hover: (draggedItem: { index: number }) => {
      if (draggedItem.index !== index) {
        moveItem(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`bg-card p-4 rounded-xl border border-border flex items-center gap-4 cursor-move transition-opacity ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <GripVertical
        className="w-5 h-5 flex-shrink-0"
        style={{ color: "var(--text-tertiary)" }}
      />
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold shrink-0"
        style={{
          backgroundColor: "var(--primary-light)",
          color: "var(--primary)",
        }}
      >
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="font-medium truncate"
          style={{ color: "var(--text-primary)" }}
        >
          {item.title}
        </p>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {item.modules} Modul
        </p>
      </div>
      <div className="flex gap-2 shrink-0">
        <button
          onClick={() => onEdit(item)}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          style={{ color: "var(--text-secondary)" }}
          title="Edit"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="p-2 rounded-lg hover:bg-red-50 transition-colors text-red-500"
          title="Hapus"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function LearningPath() {
  const [showModal, setShowModal] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<string>("");
  const [paths, setPaths] = useState<{ [key: string]: PathItem[] }>({});
  const [schemes, setSchemes] = useState<Scheme[]>([]);

  // Form States
  const [newPathTitle, setNewPathTitle] = useState("");
  const [newPathModules, setNewPathModules] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  // Loading States
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSchemesAndPaths = async () => {
    try {
      setIsLoading(true);
      const [schemeRes, sectionRes] = await Promise.all([
        apiFetch("/api/schemes"),
        apiFetch("/api/sections"),
      ]);

      const schemeData = await schemeRes.json();
      const sectionData = await sectionRes.json();

      const schemesList = Array.isArray(schemeData)
        ? schemeData
        : schemeData.data || [];
      const sectionsList = Array.isArray(sectionData)
        ? sectionData
        : sectionData.data || [];

      setSchemes(schemesList);

      // Group sections by scheme_id
      const grouped = sectionsList.reduce(
        (acc: { [key: string]: PathItem[] }, item: any) => {
          const key = String(item.scheme_id || "full-stack");
          if (!acc[key]) acc[key] = [];
          acc[key].push({
            id: item.id,
            title: item.title,
            modules: item.modules_count || item.modules || 0,
            order: item.order_num || item.order || 0,
          });
          return acc;
        },
        {},
      );

      // Sort items based on order
      Object.keys(grouped).forEach((key) => {
        grouped[key].sort((a, b) => a.order - b.order);
      });

      setPaths(grouped);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemesAndPaths();
  }, []);

  // Update urutan secara lokal sekaligus kirim ke backend saat drag-and-drop selesai
  const moveItem = async (fromIndex: number, toIndex: number) => {
    if (!selectedScheme) return;

    const items = [...(paths[selectedScheme] || [])];
    const [movedItem] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, movedItem);

    // Update state lokal seketika agar UI responsif
    setPaths({ ...paths, [selectedScheme]: items });

    // Sinkronisasi urutan baru ke backend
    try {
      await Promise.all(
        items.map((item, idx) =>
          apiFetch(`/api/sections/${item.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order_num: idx + 1 }),
          }),
        ),
      );
    } catch (error) {
      console.error("Gagal memperbarui urutan path:", error);
    }
  };

  const handleSave = async () => {
    if (!newPathTitle.trim()) {
      alert("Nama learning path wajib diisi!");
      return;
    }

    try {
      setIsSaving(true);
      const currentPaths = paths[selectedScheme] || [];
      const payload = {
        title: newPathTitle.trim(),
        modules_count: parseInt(newPathModules, 10) || 0,
        order_num: editId ? undefined : currentPaths.length + 1,
        scheme_id: selectedScheme,
      };

      const endpoint = editId ? `/api/sections/${editId}` : "/api/sections";
      const method = editId ? "PUT" : "POST";

      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setNewPathTitle("");
        setNewPathModules("");
        setEditId(null);
        fetchSchemesAndPaths();
      } else {
        alert("Gagal menyimpan learning path.");
      }
    } catch (error) {
      console.error("Error saving path:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: PathItem) => {
    setNewPathTitle(item.title);
    setNewPathModules(item.modules.toString());
    setEditId(item.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus learning path ini?")) {
      try {
        const res = await apiFetch(`/api/sections/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchSchemesAndPaths();
        }
      } catch (error) {
        console.error("Error deleting path:", error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data learning path...</p>
      </div>
    );
  }

  const currentSchemePaths = paths[selectedScheme] || [];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="page-content space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="mb-2 text-2xl font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Learning Path Management
            </h1>
            <p style={{ color: "var(--text-secondary)" }}>
              Pilih pelatihan dan kelola urutan learning path dengan drag & drop
            </p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setNewPathTitle("");
              setNewPathModules("");
              setShowModal(true);
            }}
            disabled={!selectedScheme}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            <Plus className="w-5 h-5" />
            Tambah Learning Path
          </button>
        </div>

        {/* Hierarchy Selector */}
        <HierarchySelector
          levels={[
            {
              label: "Pilih Pelatihan",
              options: schemes.map((scheme) => ({
                ...scheme,
                count: paths[scheme.id]?.length || 0,
              })),
              selected: selectedScheme,
              onSelect: setSelectedScheme,
            },
          ]}
        />

        {/* Empty State */}
        {!selectedScheme && (
          <div className="bg-card p-12 rounded-xl border border-border text-center">
            <AlertCircle
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: "var(--warning)" }}
            />
            <h3
              className="mb-2 text-lg font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Pilih Pelatihan
            </h3>
            <p style={{ color: "var(--text-secondary)" }}>
              Silakan pilih pelatihan terlebih dahulu untuk melihat dan
              mengelola learning path-nya
            </p>
          </div>
        )}

        {/* Learning Paths */}
        {selectedScheme && (
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3
                  className="text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {schemes.find((s) => String(s.id) === String(selectedScheme))
                    ?.name || "Pelatihan"}
                </h3>
                <p
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {currentSchemePaths.length} Learning Paths
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {currentSchemePaths.map((item, index) => (
                <DraggablePathItem
                  key={item.id}
                  item={item}
                  index={index}
                  moveItem={moveItem}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}

              {currentSchemePaths.length === 0 && (
                <div className="text-center py-12 border border-dashed border-border rounded-xl">
                  <p
                    style={{ color: "var(--text-secondary)" }}
                    className="mb-3"
                  >
                    Belum ada learning path untuk pelatihan ini
                  </p>
                  <button
                    onClick={() => {
                      setEditId(null);
                      setNewPathTitle("");
                      setNewPathModules("");
                      setShowModal(true);
                    }}
                    className="px-6 py-2.5 rounded-xl font-medium transition-colors text-sm"
                    style={{
                      backgroundColor: "var(--primary)",
                      color: "var(--primary-foreground)",
                    }}
                  >
                    Tambah Learning Path Pertama
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl border border-border max-w-xl w-full shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h2
                  className="text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {editId ? "Edit Learning Path" : "Tambah Learning Path Baru"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors text-gray-400"
                  disabled={isSaving}
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label
                    className="block text-sm mb-2 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Pelatihan Terpilih
                  </label>
                  <input
                    type="text"
                    value={
                      schemes.find(
                        (s) => String(s.id) === String(selectedScheme),
                      )?.name || ""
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
                    Nama Learning Path *
                  </label>
                  <input
                    type="text"
                    value={newPathTitle}
                    onChange={(e) => setNewPathTitle(e.target.value)}
                    placeholder="Contoh: Pengenalan Dasar HTML & CSS"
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
                    Jumlah Modul
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newPathModules}
                    onChange={(e) => setNewPathModules(e.target.value)}
                    placeholder="Contoh: 5"
                    className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    style={{
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                    }}
                  />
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
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? "Menyimpan..." : "Simpan Learning Path"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DndProvider>
  );
}
