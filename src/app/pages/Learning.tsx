import { useState, useRef, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  Circle,
  Lock,
  ChevronRight,
  PlayCircle,
  Maximize,
  CheckCircle2,
  AlertCircle,
  ChevronsLeft,
  ChevronsRight,
  Upload,
  Link as LinkIcon,
  FileText,
  X,
  User,
  Clock,
  ExternalLink,
} from "lucide-react";
import { apiFetch } from "../../utils/api";
// import { trainingsData } from './TrainingData';

export function Learning() {
  const currentUserId = localStorage.getItem("userId") || "guest";
  // --- STATE MANAGEMENT ---
  const [expandedSection, setExpandedSection] = useState(0);
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    typeof window === "undefined" || window.innerWidth >= 1024,
  );

  const videoContainerRef = useRef<HTMLDivElement>(null);

  // --- MENGAMBIL DATA SKEMA YANG DIPILIH DARI URL ATAU DATABASE ---
  const { id } = useParams();

  const [training, setTraining] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch data training dari API
  useEffect(() => {
    const fetchTrainingData = async () => {
      setLoading(true);
      try {
        let targetId = id;

        if (!targetId) {
          const userId = localStorage.getItem("userId");
          if (userId) {
            const participantRes = await apiFetch(
              `/api/participants/${userId}`,
            );
            const participantData = await participantRes.json();
            if (participantData?.data?.scheme_id) {
              targetId = String(participantData.data.scheme_id);
            }
          }
        }

        if (targetId) {
          const res = await apiFetch(`/api/schemes/${targetId}`);
          const data = await res.json();
          if (data.data) {
            const scheme = data.data;
            const mappedTraining = {
              ...scheme,
              title: scheme.name,
              learningPath:
                scheme.sections?.map((section: any) => ({
                  ...section,
                  title: section.title,
                  modules: section.modules?.map((m: any) => {
                    const firstMaterial = m.materials?.[0];
                    return {
                      ...m,
                      type: firstMaterial ? firstMaterial.type : "video",
                      contentUrl: firstMaterial
                        ? firstMaterial.type === "video"
                          ? firstMaterial.url || "cFknhEPt1r4"
                          : "/assets/pdf/modul.pdf"
                        : "cFknhEPt1r4",
                      instructor: "Instruktur Profesional",
                    };
                  }),
                })) || [],
            };
            setTraining(mappedTraining);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainingData();
  }, [id]);

  // --- MEMPROSES DATA MODUL DARI LEARNING PATH ---
  const allModules = useMemo(() => {
    if (!training || !training.learningPath) return [];
    return training.learningPath.flatMap((section: any, sectionIndex: number) =>
      (section.modules || []).map((module: any, moduleIndex: number) => ({
        ...module,
        sectionTitle: `Sesi ${sectionIndex + 1}: ${section.title}`,
        sesi: sectionIndex + 1,
        bagian: moduleIndex + 1,
      })),
    );
  }, [training]);

  // Set modul awal otomatis saat skema diganti
  useEffect(() => {
    if (allModules.length > 0 && !selectedModuleId) {
      // Find the first module that is NOT passed
      const firstUnfinished = allModules.find(
        (m) =>
          m.status !== "completed" &&
          localStorage.getItem(
            `quiz_passed_module_${currentUserId}_${m.id}`,
          ) !== "true",
      );
      const targetId = firstUnfinished ? firstUnfinished.id : allModules[0].id;
      setSelectedModuleId(targetId);
      setIsVideoFinished(
        localStorage.getItem(`video_finished_${currentUserId}_${targetId}`) ===
          "true",
      );
    }
  }, [allModules, selectedModuleId]);

  // Load status tontonan saat modul berganti
  useEffect(() => {
    if (selectedModuleId) {
      setIsVideoFinished(
        localStorage.getItem(
          `video_finished_${currentUserId}_${selectedModuleId}`,
        ) === "true",
      );
    }
  }, [selectedModuleId]);

  // Buka dropdown sesi otomatis
  useEffect(() => {
    if (!training || !training.learningPath) return;
    const activeSectionIndex = training.learningPath.findIndex((section: any) =>
      (section.modules || []).some((m: any) => m.id === selectedModuleId),
    );
    if (activeSectionIndex !== -1) {
      setExpandedSection(activeSectionIndex);
    }
  }, [selectedModuleId, training]);

  const currentModuleIndexInAll = allModules.findIndex(
    (m) => m.id === selectedModuleId,
  );
  const currentModule = allModules[currentModuleIndexInAll] || allModules[0];

  const handlePrevious = () => {
    if (currentModuleIndexInAll > 0)
      setSelectedModuleId(allModules[currentModuleIndexInAll - 1].id);
  };

  const handleNext = () => {
    if (currentModuleIndexInAll < allModules.length - 1)
      setSelectedModuleId(allModules[currentModuleIndexInAll + 1].id);
  };

  const handleModuleSelect = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const isCurrentModuleQuizPassed =
    currentModule?.status === "completed" ||
    localStorage.getItem(
      `quiz_passed_module_${currentUserId}_${selectedModuleId}`,
    ) === "true";

  // --- MENGHITUNG DAN MENYIMPAN PROGRESS ---
  useEffect(() => {
    if (allModules.length > 0) {
      const completedCount = allModules.filter(
        (m) =>
          m.status === "completed" ||
          localStorage.getItem(
            `quiz_passed_module_${currentUserId}_${m.id}`,
          ) === "true",
      ).length;
      const progress = Math.round((completedCount / allModules.length) * 100);

      const userId = localStorage.getItem("userId");
      if (userId) {
        apiFetch(`/api/participants/${userId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ progress }),
        }).catch((err) => console.error("Failed to update progress", err));
      }
    }
  }, [allModules, isCurrentModuleQuizPassed]); // Recalculate if quiz is just passed

  // --- PERBAIKAN: Fungsi getYoutubeUrl ---
  // --- FUNGSI PARSING YOUTUBE URL (BULLETPROOF) ---
  const getYoutubeUrl = (url?: string) => {
    if (!url) return "";
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/,
    );
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const videoId = match ? match[1] : url; // Fallback ke URL jika tidak match (siapa tahu cuma ID)
    
    // Pastikan videoId hanya mengambil ID utamanya
    const cleanId = videoId.replace(/[^a-zA-Z0-9_-]/g, "");
    
    if (!cleanId) return "";
    
    return `https://www.youtube.com/embed/${cleanId}?rel=0&origin=${encodeURIComponent(origin)}`;
  };

  const getStatusIcon = (status: string, moduleId: string) => {
    if (
      localStorage.getItem(
        `quiz_passed_module_${currentUserId}_${moduleId}`,
      ) === "true" ||
      status === "completed"
    ) {
      return (
        <CheckCircle2 className="w-5 h-5" style={{ color: "var(--success)" }} />
      );
    }
    switch (status) {
      case "active":
        return (
          <Circle className="w-5 h-5" style={{ color: "var(--primary)" }} />
        );
      default:
        return (
          <Lock className="w-4 h-4" style={{ color: "var(--text-tertiary)" }} />
        );
    }
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      videoContainerRef.current
        ?.requestFullscreen()
        .catch((err) => console.error(err));
    } else {
      document.exitFullscreen();
    }
  };

  // Jangan render jika data belum siap
  if (loading)
    return (
      <div className="page-content space-y-6 flex items-center justify-center h-64">
        <div
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"
          style={{ borderColor: "var(--primary)" }}
        ></div>
      </div>
    );
  if (!training || !currentModule)
    return <div className="page-content text-center">Memuat modul...</div>;

  return (
    <div className="relative flex h-full min-h-0 overflow-hidden bg-background">
      {isSidebarOpen && (
        <button
          aria-label="Tutup daftar modul"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* --- BAGIAN SIDEBAR --- */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-card border-r border-border flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden h-full group transform lg:static lg:z-auto lg:translate-x-0 ${
          isSidebarOpen
            ? "w-[min(340px,calc(100vw-2rem))] translate-x-0 cursor-default lg:w-[340px]"
            : "w-[min(340px,calc(100vw-2rem))] -translate-x-full lg:w-12 lg:translate-x-0 cursor-pointer hover:bg-muted"
        }`}
        onClick={() => {
          if (!isSidebarOpen) setIsSidebarOpen(true);
        }}
        title={!isSidebarOpen ? "Buka Sidebar" : ""}
      >
        <div
          className={`w-full lg:w-[340px] h-full overflow-y-auto flex flex-col transition-opacity duration-300 ${
            isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          {/* Header Sidebar */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2
              className="text-xl font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Pembelajaran
            </h2>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsSidebarOpen(false);
              }}
              className="p-1.5 rounded-full border border-border hover:bg-muted transition-colors flex-shrink-0"
              style={{ color: "var(--text-secondary)" }}
              title="Tutup Sidebar"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6">
            <h3
              className="text-sm font-semibold uppercase tracking-wider"
              style={{ color: "var(--primary)" }}
            >
              Skema Aktif
            </h3>
            <p
              className="text-base font-medium mt-1 leading-snug"
              style={{ color: "var(--text-primary)" }}
            >
              {training.title}
            </p>
          </div>

          <div className="px-4 pb-4 space-y-2 flex-1">
            {training.learningPath.map((section: any, sectionIndex: number) => (
              <div key={sectionIndex}>
                <button
                  onClick={() =>
                    setExpandedSection(
                      expandedSection === sectionIndex ? -1 : sectionIndex,
                    )
                  }
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors ${
                    expandedSection === sectionIndex
                      ? "bg-muted"
                      : "hover:bg-muted"
                  }`}
                >
                  <span
                    className="font-medium text-left text-sm leading-snug pr-2"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Sesi {sectionIndex + 1}: {section.title}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 flex-shrink-0 transition-transform ${expandedSection === sectionIndex ? "rotate-90" : ""}`}
                    style={{ color: "var(--text-secondary)" }}
                  />
                </button>

                {expandedSection === sectionIndex && (
                  <div className="ml-4 mt-2 space-y-1">
                    {section.modules.map((module: any) => {
                      const isAccessible = module.status !== "locked";

                      return (
                        <div
                          key={module.id}
                          className={`rounded-xl transition-colors p-1.5 ${
                            selectedModuleId === module.id
                              ? "bg-primary-light/40"
                              : ""
                          }`}
                        >
                          <button
                            onClick={() => {
                              if (isAccessible) handleModuleSelect(module.id);
                            }}
                            className={`w-full text-left flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                              selectedModuleId === module.id
                                ? ""
                                : "hover:bg-muted"
                            } ${!isAccessible ? "opacity-50 cursor-not-allowed" : ""}`}
                          >
                            <div className="mt-0.5 flex-shrink-0">
                              {getStatusIcon(module.status, module.id)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className="text-sm font-medium leading-tight"
                                style={{
                                  color:
                                    selectedModuleId === module.id
                                      ? "var(--primary)"
                                      : "var(--text-primary)",
                                }}
                              >
                                {module.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span
                                  className="text-xs px-1.5 py-0.5 rounded-md border"
                                  style={{
                                    backgroundColor: "var(--card)",
                                    borderColor: "var(--border)",
                                    color: "var(--text-secondary)",
                                  }}
                                >
                                  {module.type === "video"
                                    ? "🎥 Video"
                                    : "📄 PDF"}
                                </span>
                                <span
                                  className="text-xs"
                                  style={{ color: "var(--text-tertiary)" }}
                                >
                                  {module.duration}
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {!isSidebarOpen && (
          <div className="absolute inset-0 hidden lg:flex flex-col items-center pt-8 text-muted-foreground pointer-events-none">
            <ChevronsRight className="w-5 h-5 opacity-70 group-hover:text-primary group-hover:opacity-100 transition-all" />
          </div>
        )}
      </aside>

      {/* --- BAGIAN MAIN CONTENT --- */}
      <div className="flex-1 min-w-0 h-full overflow-y-auto relative bg-muted/10">
        {!isSidebarOpen && (
          <button
            aria-label="Buka daftar modul"
            className="fixed top-20 left-4 z-30 rounded-lg border border-border bg-card p-2 shadow-sm lg:absolute lg:top-4"
            onClick={() => setIsSidebarOpen(true)}
          >
            <ChevronsRight className="h-5 w-5" />
          </button>
        )}
        <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Breadcrumb Area */}
          <div
            className="flex items-center gap-2 text-sm flex-wrap"
            style={{ color: "var(--text-secondary)" }}
          >
            <span className="font-semibold text-primary">{training.title}</span>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <span>{currentModule.sectionTitle}</span>
          </div>

          <h1
            className="text-2xl sm:text-3xl font-bold leading-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {currentModule.title}
          </h1>

          {/* Meta Info Tambahan */}
          <div
            className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            <div className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-lg border border-border shadow-sm">
              <User className="w-4 h-4 text-primary" />
              <span className="font-medium">
                Instruktur: {currentModule.instructor}
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-lg border border-border shadow-sm">
              <Clock className="w-4 h-4 text-primary" />
              <span className="font-medium">{currentModule.duration}</span>
            </div>
          </div>

          {/* Media Player Area (Video atau PDF) */}
          <div
            ref={videoContainerRef}
            className="bg-card rounded-2xl overflow-hidden aspect-video w-full mx-auto relative group shadow-sm border border-border flex flex-col items-center justify-center"
          >
            {currentModule.type === "video" ? (
              <>
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={getYoutubeUrl(currentModule.contentUrl)}
                  title="Video Pembelajaran"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                ></iframe>
                <button
                  onClick={toggleFullScreen}
                  className="absolute bottom-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center gap-2 backdrop-blur-sm"
                >
                  <Maximize className="w-5 h-5" />
                </button>
              </>
            ) : currentModule.type === "pdf" ? (
              <div className="flex flex-col items-center justify-center text-center p-8 space-y-4 bg-muted/30 w-full h-full">
                <FileText className="w-20 h-20 text-primary opacity-80" />
                <div>
                  <h3
                    className="text-xl font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Dokumen Materi (PDF)
                  </h3>
                  <p
                    className="text-sm mt-1 max-w-md"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Silakan baca dokumen panduan ini untuk menyelesaikan sesi
                    materi terkait.
                  </p>
                </div>
                <a
                  href={currentModule.contentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 shadow-md mt-2"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                >
                  Buka Dokumen PDF <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full text-muted-foreground">
                <PlayCircle className="w-16 h-16 mb-4 opacity-50" />
                <p>Format materi tidak dikenali</p>
              </div>
            )}
          </div>

          <div className="flex justify-end mx-auto">
            <button
              onClick={() => {
                setIsVideoFinished(true);
                localStorage.setItem(
                  `video_finished_${currentUserId}_${selectedModuleId}`,
                  "true",
                );
              }}
              disabled={isVideoFinished}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm ${
                isVideoFinished
                  ? "bg-green-100 text-green-700 border-green-200 cursor-default"
                  : "bg-card text-primary border-border hover:bg-muted"
              } border`}
            >
              {isVideoFinished
                ? "✓ Materi Selesai Dipelajari"
                : "Tandai Selesai"}
            </button>
          </div>

          {/* Teks Materi Otomatis Berdasarkan Title */}
          <div className="bg-card text-base p-8 rounded-2xl border border-border prose max-w-none shadow-sm">
            <h2
              className="text-xl font-bold mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Deskripsi Sesi
            </h2>
            <p style={{ color: "var(--text-secondary)" }}>
              Selamat datang di modul <strong>{currentModule.title}</strong>{" "}
              yang dipandu oleh instruktur{" "}
              <strong>{currentModule.instructor}</strong>.
            </p>
            <p style={{ color: "var(--text-secondary)" }}>
              Silakan perhatikan seluruh penjelasan pada{" "}
              {currentModule.type === "video"
                ? "video instruksional"
                : "dokumen lampiran"}{" "}
              di atas untuk memenuhi target kompetensi sesi ini. Anda wajib
              menekan tombol "Tandai Selesai" setelah materi dipahami.
            </p>
          </div>

          <hr className="my-8 border-border" />

          {/* KUIS CALL TO ACTION */}
          <div
            className={`p-6 rounded-2xl border-2 flex flex-col md:flex-row items-center justify-between gap-6 ${isCurrentModuleQuizPassed ? "border-green-200 bg-green-50" : "border-dashed"}`}
            style={{
              borderColor: isCurrentModuleQuizPassed
                ? "var(--success)"
                : "var(--primary)",
              backgroundColor: isCurrentModuleQuizPassed
                ? "var(--success-light)"
                : "var(--primary-light)",
            }}
          >
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                {isCurrentModuleQuizPassed ? (
                  <CheckCircle2
                    className="w-5 h-5"
                    style={{ color: "var(--success)" }}
                  />
                ) : (
                  <AlertCircle
                    className="w-5 h-5"
                    style={{ color: "var(--primary)" }}
                  />
                )}
                <h3
                  className="font-bold text-lg"
                  style={{ color: "var(--text-primary)" }}
                >
                  {isCurrentModuleQuizPassed
                    ? "Kuis Berhasil Diselesaikan!"
                    : "Kuis / Asesmen Modul"}
                </h3>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {isCurrentModuleQuizPassed ? (
                  "Anda telah lulus kuis untuk modul ini. Silakan lanjutkan ke modul berikutnya!"
                ) : (
                  <>
                    Selesaikan kuis dengan nilai sempurna{" "}
                    <strong>(Benar Semua)</strong> untuk membuka materi
                    berikutnya. Jika belum mencapai target, silakan pelajari
                    kembali materi ini.
                  </>
                )}
              </p>
            </div>

            <div className="flex-shrink-0">
              {isCurrentModuleQuizPassed ? (
                <button
                  disabled
                  className="px-8 py-3 rounded-xl font-bold transition-colors cursor-default flex items-center gap-2 text-sm text-white"
                  style={{ backgroundColor: "var(--success)" }}
                >
                  <CheckCircle2 className="w-4 h-4" /> Kuis Lulus
                </button>
              ) : isVideoFinished ? (
                <Link
                  to={{
                    pathname: "/quiz",
                    search: `?moduleId=${selectedModuleId}`,
                  }}
                  className="px-8 py-3 rounded-xl font-bold transition-transform hover:scale-105 inline-flex items-center gap-2 shadow-sm text-sm"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                >
                  Mulai Quiz ➔
                </Link>
              ) : (
                <button
                  disabled
                  className="px-8 py-3 rounded-xl font-bold transition-colors opacity-50 cursor-not-allowed flex items-center gap-2 text-sm"
                  style={{
                    backgroundColor: "var(--muted)",
                    color: "var(--text-secondary)",
                    border: "1px solid var(--border)",
                  }}
                  title="Tandai materi selesai terlebih dahulu"
                >
                  <Lock className="w-4 h-4" /> Mulai Quiz
                </button>
              )}
            </div>
          </div>

          {/* NAVIGASI MODUL */}
          <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-6 border-t border-border">
            <button
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold border border-border hover:bg-card hover:shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              style={{
                color: "var(--text-primary)",
                backgroundColor: "var(--muted)",
              }}
              onClick={handlePrevious}
              disabled={currentModuleIndexInAll === 0}
            >
              ← Modul Sebelumnya
            </button>

            {currentModuleIndexInAll < allModules.length - 1 &&
              (isCurrentModuleQuizPassed ? (
                <button
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold transition-all hover:scale-105 shadow-md text-sm"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                  onClick={handleNext}
                >
                  Modul Selanjutnya →
                </button>
              ) : (
                <button
                  disabled
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold transition-colors opacity-50 cursor-not-allowed flex items-center gap-2 border border-border text-sm"
                  style={{
                    backgroundColor: "var(--muted)",
                    color: "var(--text-secondary)",
                  }}
                  title="Selesaikan kuis terlebih dahulu"
                >
                  Modul Selanjutnya <Lock className="w-4 h-4" />
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
