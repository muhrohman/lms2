import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Eye, AlertCircle, Loader2 } from "lucide-react";
import { HierarchySelector } from "../../components/HierarchySelector";
import { apiFetch } from "../../../utils/api";

interface Question {
  id: string | number;
  question: string;
  options: string[];
  correct_answer_index: number;
}

interface Material {
  id: string | number;
  name?: string;
  title?: string;
  quizzes?: Array<{
    title: string;
    questions: Question[];
  }>;
}

interface Module {
  id: string | number;
  name: string;
  materials: Material[];
}

interface Scheme {
  id: string | number;
  name: string;
  sections?: Array<{
    modules?: Module[];
  }>;
}

export function AdminQuiz() {
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedPath, setSelectedPath] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [editingQuestionId, setEditingQuestionId] = useState<
    string | number | null
  >(null);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);

  const fetchSchemes = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/schemes");
      const data = await res.json();
      setSchemes(data.data || []);
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, []);

  const handleOpenAddModal = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer(0);
    setShowQuestionModal(true);
  };

  const handleOpenEditModal = (q: Question) => {
    setEditingQuestionId(q.id);
    setQuestionText(q.question);
    setOptions(q.options || ["", "", "", ""]);
    setCorrectAnswer(q.correct_answer_index ?? 0);
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async () => {
    if (!questionText.trim()) {
      alert("Pertanyaan tidak boleh kosong!");
      return;
    }
    if (options.some((opt) => !opt.trim())) {
      alert("Semua pilihan jawaban (A, B, C, D) harus diisi!");
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        materialId: selectedMaterial,
        question: questionText.trim(),
        options: options.map((opt) => opt.trim()),
        correctAnswer,
      };

      const method = editingQuestionId ? "PUT" : "POST";
      // DIPERBAIKI: Menggunakan /api/questions sesuai index.ts backend
      const endpoint = editingQuestionId
        ? `/api/questions/${editingQuestionId}`
        : "/api/questions";

      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowQuestionModal(false);
        await fetchSchemes();
      } else {
        alert("Gagal menyimpan soal");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan pada server");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async (id: string | number) => {
    if (!confirm("Yakin ingin menghapus soal ini?")) return;
    try {
      // DIPERBAIKI: Menggunakan /api/questions sesuai index.ts backend
      const res = await apiFetch(`/api/questions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchSchemes();
      } else {
        alert("Gagal menghapus soal");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan");
    }
  };

  const learningPaths = schemes.map((s) => ({ id: s.id, name: s.name }));

  const currentScheme = schemes.find(
    (s) => String(s.id) === String(selectedPath),
  );

  // DIPERBAIKI: Memetakan 'title' dari database agar dropdown modul tidak kosong
  const currentModules: Module[] = currentScheme
    ? (currentScheme.sections || [])
        .flatMap((sec: any) => sec.modules || [])
        .map((m: any) => ({
          id: m.id,
          name: m.title || m.name,
          materials: m.materials || [],
        }))
    : [];

  const currentModule = currentModules.find(
    (m) => String(m.id) === String(selectedModule),
  );
  const currentMaterials = currentModule ? currentModule.materials : [];

  const currentMaterialData = currentMaterials.find(
    (m) => String(m.id) === String(selectedMaterial),
  );
  const questions = currentMaterialData?.quizzes?.[0]?.questions;
  const currentQuiz =
    questions && questions.length > 0
      ? {
          title: `Quiz ${currentMaterialData?.title || currentMaterialData?.name || ""}`,
          questions,
        }
      : null;

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data quiz...</p>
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
            Management Quiz
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Pilih Learning Path, Modul, dan Materi untuk mengelola quiz
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          disabled={!selectedMaterial}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Plus className="w-5 h-5" />
          Tambah Soal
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
              setSelectedMaterial("");
            },
          },
          {
            label: "Modul",
            options: currentModules,
            selected: selectedModule,
            onSelect: (id) => {
              setSelectedModule(id);
              setSelectedMaterial("");
            },
          },
          {
            label: "Materi",
            options: currentMaterials.map((m) => ({
              ...m,
              name: m.name || m.title || "Materi",
              count: m.quizzes ? m.quizzes.length : 0,
            })),
            selected: selectedMaterial,
            onSelect: setSelectedMaterial,
          },
        ]}
      />

      {/* Empty States */}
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
            Silakan pilih Learning Path terlebih dahulu
          </p>
        </div>
      )}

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
            Silakan pilih Modul untuk melihat materi-materinya
          </p>
        </div>
      )}

      {selectedPath && selectedModule && !selectedMaterial && (
        <div className="bg-card p-12 rounded-xl border border-border text-center shadow-sm">
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--warning)" }}
          />
          <h3
            className="mb-2 text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Pilih Materi
          </h3>
          <p style={{ color: "var(--text-secondary)" }}>
            {currentMaterials.length > 0
              ? "Silakan pilih Materi untuk melihat dan mengelola quiz-nya"
              : "Modul ini belum memiliki materi. Upload materi terlebih dahulu."}
          </p>
        </div>
      )}

      {/* Quiz Content */}
      {selectedPath && selectedModule && selectedMaterial && currentQuiz && (
        <div className="space-y-4">
          <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3
                  className="mb-2 text-xl font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {currentQuiz.title}
                </h3>
                <p
                  style={{ color: "var(--text-secondary)" }}
                  className="text-sm"
                >
                  {currentQuiz.questions.length} soal pilihan ganda
                </p>
              </div>
              <button
                className="px-4 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors flex items-center gap-2 text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                <Eye className="w-4 h-4" /> Preview Quiz
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {currentQuiz.questions.map((q, index) => (
              <div
                key={q.id}
                className="bg-card p-6 rounded-xl border border-border shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold flex-shrink-0"
                    style={{
                      backgroundColor: "var(--primary-light)",
                      color: "var(--primary)",
                    }}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p
                      className="font-semibold mb-3 text-base"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-xl border ${optionIndex === q.correct_answer_index ? "border-success" : "border-border"}`}
                          style={
                            optionIndex === q.correct_answer_index
                              ? { backgroundColor: "var(--success-light)" }
                              : {}
                          }
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="text-sm font-medium"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            <span
                              className="text-sm"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {option}
                            </span>
                            {optionIndex === q.correct_answer_index && (
                              <span
                                className="ml-auto text-xs font-medium px-2 py-1 rounded"
                                style={{
                                  backgroundColor: "var(--success)",
                                  color: "var(--success-foreground)",
                                }}
                              >
                                Benar
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEditModal(q)}
                      className="p-2 rounded-lg hover:bg-muted text-gray-500 transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedPath && selectedModule && selectedMaterial && !currentQuiz && (
        <div className="bg-card p-12 rounded-xl border border-border text-center shadow-sm">
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--warning)" }}
          />
          <h3
            className="mb-2 text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Quiz Belum Dibuat
          </h3>
          <p
            className="mb-4 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Materi ini belum memiliki quiz. Silakan buat soal pilihan ganda
            pertama.
          </p>
          <button
            onClick={handleOpenAddModal}
            className="px-6 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            Buat Quiz
          </button>
        </div>
      )}

      {/* Add/Edit Question Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
              <h2
                className="text-xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {editingQuestionId ? "Edit Soal Quiz" : "Tambah Soal Baru"}
              </h2>
              <button
                onClick={() => setShowQuestionModal(false)}
                className="p-2 rounded-lg hover:bg-muted text-gray-400"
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
                  Pertanyaan *
                </label>
                <textarea
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Masukkan pertanyaan..."
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary resize-none text-sm"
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
                  Pilihan Jawaban (Pilih radio button untuk jawaban benar)
                </label>
                <div className="space-y-3">
                  {["A", "B", "C", "D"].map((letter, index) => (
                    <div key={letter} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="correct-answer"
                        className="w-5 h-5 accent-primary cursor-pointer"
                        checked={correctAnswer === index}
                        onChange={() => setCorrectAnswer(index)}
                      />
                      <span
                        className="font-semibold text-sm"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {letter}.
                      </span>
                      <input
                        type="text"
                        value={options[index] || ""}
                        onChange={(e) => {
                          const newOpts = [...options];
                          newOpts[index] = e.target.value;
                          setOptions(newOpts);
                        }}
                        placeholder={`Pilihan ${letter}`}
                        className="flex-1 px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        style={{
                          backgroundColor: "var(--input-background)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end sticky bottom-0 bg-card z-10">
              <button
                onClick={() => setShowQuestionModal(false)}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Batal
              </button>
              <button
                onClick={handleSaveQuestion}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving ? "Menyimpan..." : "Simpan Soal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
