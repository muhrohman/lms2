import { useState, useEffect, useRef, useMemo } from "react";
import { Download, Share2, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { apiFetch } from "../../utils/api";

interface CertificateItem {
  id: string | number;
  status?: string;
  certificate_number?: string;
  scheme_id?: string;
  scheme?: {
    name?: string;
  };
  issue_date?: string;
  created_at?: string;
}

interface Participant {
  id?: number | string;
  name?: string;
  scheme_id?: string;
  progress?: number;
  scheme?: {
    id?: string;
    name?: string;
  };
  certificates?: CertificateItem[];
}

export function Certificate() {
  const componentRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [participantData, setParticipantData] = useState<Participant | null>(
    null,
  );
  const [schemeDetails, setSchemeDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        let userId = localStorage.getItem("userId");
        if (!userId) {
          const token = localStorage.getItem("token");
          if (token) {
            try {
              const payload = JSON.parse(atob(token.split(".")[1]));
              if (payload.id) {
                userId = payload.id.toString();
                localStorage.setItem("userId", userId!);
              }
            } catch (e) {
              console.error("Invalid token payload", e);
            }
          }
        }
        if (!userId) {
          setIsLoading(false);
          return;
        }

        const response = await apiFetch(`/api/participants/${userId}`);
        if (!response.ok) throw new Error("Gagal mengambil data peserta");

        const resJson = await response.json();
        const pData = resJson.data || resJson;
        setParticipantData(pData);

        const schemeId =
          pData?.scheme_id ||
          pData?.scheme?.id ||
          pData?.certificates?.[0]?.scheme_id ||
          localStorage.getItem("activeTrainingId");

        if (schemeId) {
          try {
            const schemeRes = await apiFetch(`/api/schemes/${schemeId}`);
            if (schemeRes.ok) {
              const sJson = await schemeRes.json();
              setSchemeDetails(sJson.data || sJson);
            }
          } catch (schemeErr) {
            console.error("Error fetching scheme details:", schemeErr);
          }
        }
      } catch (error) {
        console.error("Error fetching certificate data:", error);
        toast.error("Gagal memuat data sertifikat");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCertificate();
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const certificates = participantData?.certificates || [];
  const cert = certificates[0];

  // Ekstrak semua modul dari tiap section skema pelatihan
  const allModules = useMemo(() => {
    if (!schemeDetails?.sections) return [];
    return schemeDetails.sections.flatMap((s: any) => s.modules || []);
  }, [schemeDetails]);

  const totalModulesCount = allModules.length;

  // 1. Modul Selesai:
  // Berdasarkan modul yang telah diselesaikan dari skema pelatihan
  const completedModules = useMemo(() => {
    if (totalModulesCount === 0) return 0;
    if (cert || (participantData?.progress && participantData.progress >= 100)) {
      return totalModulesCount;
    }
    const currentUserId = participantData?.id || localStorage.getItem("userId") || "";
    const localPassed = allModules.filter(
      (m: any) =>
        m.status === "completed" ||
        (currentUserId &&
          localStorage.getItem(
            `quiz_passed_module_${currentUserId}_${m.id}`,
          ) === "true"),
    ).length;
    if (localPassed > 0) return localPassed;
    return Math.round(
      ((participantData?.progress || 0) / 100) * totalModulesCount,
    );
  }, [allModules, totalModulesCount, cert, participantData]);

  // 2. Quiz Lulus:
  // Berdasarkan jumlah kuis dari seluruh modul dalam skema pelatihan
  const { totalQuizzesCount, passedQuizzes } = useMemo(() => {
    let quizCount = 0;
    allModules.forEach((m: any) => {
      let modQuizzes = 0;
      if (Array.isArray(m.materials)) {
        m.materials.forEach((mat: any) => {
          if (Array.isArray(mat.quizzes) && mat.quizzes.length > 0) {
            modQuizzes += mat.quizzes.length;
          }
        });
      }
      if (modQuizzes === 0 && m.has_quiz) {
        modQuizzes = 1;
      }
      quizCount += modQuizzes;
    });

    let passed = 0;
    if (cert || (participantData?.progress && participantData.progress >= 100)) {
      passed = quizCount > 0 ? quizCount : (completedModules > 0 ? completedModules : 1);
    } else {
      const currentUserId = participantData?.id || localStorage.getItem("userId") || "";
      const localQuizPassed = allModules.filter(
        (m: any) =>
          currentUserId &&
          localStorage.getItem(
            `quiz_passed_module_${currentUserId}_${m.id}`,
          ) === "true",
      ).length;
      passed =
        localQuizPassed > 0
          ? localQuizPassed
          : quizCount > 0
          ? Math.round(((participantData?.progress || 0) / 100) * quizCount)
          : completedModules;
    }

    return {
      totalQuizzesCount: quizCount,
      passedQuizzes: passed,
    };
  }, [allModules, cert, participantData, completedModules]);

  // 3. Tingkat Kelulusan:
  // Persentase kelulusan/progress peserta (100% jika telah lulus dan memiliki sertifikat)
  const passingRate = participantData?.progress
    ? `${participantData.progress}%`
    : "100%";

  // 4. Jam Belajar:
  // Total akumulasi durasi (menit) dari semua modul/materi dalam skema dikonversi ke jam
  const learningHours = useMemo(() => {
    const totalMinutes = allModules.reduce((acc: number, m: any) => {
      let dur = Number(m.duration) || 0;
      if (dur <= 0 && Array.isArray(m.materials)) {
        dur = m.materials.reduce(
          (mAcc: number, mat: any) => mAcc + (Number(mat.duration) || 0),
          0,
        );
      }
      return acc + dur;
    }, 0);

    if (totalMinutes > 0) {
      const rawHours = totalMinutes / 60;
      return Number.isInteger(rawHours)
        ? rawHours.toString()
        : rawHours >= 10
        ? Math.round(rawHours).toString()
        : rawHours.toFixed(1);
    }

    if (totalModulesCount > 0) {
      return totalModulesCount.toString();
    }
    return "1";
  }, [allModules, totalModulesCount]);

  const certificateData = {
    status: cert?.status || "available",
    name: participantData?.name || "Unknown Participant",
    course:
      participantData?.scheme?.name ||
      schemeDetails?.name ||
      (cert as any)?.scheme?.name ||
      "Pelatihan Lavogan",
    number: cert?.certificate_number || cert?.id || "CERT-N/A",
    issueDate: formatDate(cert?.issue_date || cert?.created_at),
    completionDate: formatDate(cert?.issue_date || cert?.created_at),
    score: passingRate,
    modules: completedModules,
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data sertifikat...</p>
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="page-content space-y-6">
        <div>
          <h1
            className="mb-2 text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Sertifikat Pelatihan
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Belum ada sertifikat. Selesaikan modul dan kuis untuk mendapatkan
            sertifikat.
          </p>
        </div>
      </div>
    );
  }

  const handleDownloadCertificate = async () => {
    if (!componentRef.current) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(componentRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
        allowTaint: true,
        windowWidth: 1123,
        windowHeight: 794,
        onclone: (clonedDoc) => {
          const el = clonedDoc.getElementById("certificate-preview");
          if (el) {
            el.style.width = "1123px";
            el.style.height = "794px";
            el.style.maxWidth = "none";
            el.style.position = "absolute";
            el.style.top = "0";
            el.style.left = "0";
            el.style.margin = "0";
            el.style.transform = "none";
          }
        },
      });

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.setProperties({
        title: `Sertifikat ${certificateData.number}`,
        subject: certificateData.course,
        author: "Lavogan",
      });

      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        0,
        0,
        pageWidth,
        pageHeight,
        undefined,
        "FAST",
      );
      pdf.save(`Sertifikat_${certificateData.number}.pdf`);
      toast.success("Sertifikat berhasil diunduh.");
    } catch (error) {
      console.error("Failed to generate certificate PDF:", error);
      toast.error("Sertifikat gagal dibuat. Silakan coba lagi.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareCertificate = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Sertifikat Pelatihan",
          text: `Saya telah menyelesaikan ${certificateData.course} di Lavogan!`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link sertifikat disalin ke clipboard!");
    }
  };

  return (
    <div className="page-content space-y-6">
      <div>
        <h1
          className="mb-2 text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Sertifikat Pelatihan
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Sertifikat resmi untuk pelatihan yang telah Anda selesaikan
        </p>
      </div>

      {/* Status Card */}
      <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "var(--success-light)" }}
          >
            <CheckCircle2
              className="w-8 h-8"
              style={{ color: "var(--success)" }}
            />
          </div>
          <div className="flex-1">
            <h3
              className="mb-1 font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Status Kelulusan
            </h3>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Selamat! Anda telah menyelesaikan pelatihan dan berhak mendapatkan
              sertifikat
            </p>
          </div>
          <div
            className="px-4 py-2 rounded-xl text-sm font-semibold"
            style={{
              backgroundColor: "var(--success-light)",
              color: "var(--success)",
            }}
          >
            Lulus
          </div>
        </div>
      </div>

      {/* Certificate Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <p
            className="text-sm mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Nomor Sertifikat
          </p>
          <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {certificateData.number}
          </p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <p
            className="text-sm mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Tanggal Terbit
          </p>
          <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {certificateData.issueDate}
          </p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <p
            className="text-sm mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Nilai Akhir
          </p>
          <p className="font-semibold" style={{ color: "var(--success)" }}>
            {certificateData.score}
          </p>
        </div>
      </div>

      {/* Certificate Preview */}
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border">
          <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>
            Preview Sertifikat
          </h3>
        </div>

        <div className="p-8">
          <div
            ref={componentRef}
            id="certificate-preview"
            className="rounded-xl border-4 p-8 md:p-12 relative print-container flex flex-col justify-between"
            style={{
              borderColor: "var(--primary)",
              width: "100%",
              aspectRatio: "297 / 210",
              background: "linear-gradient(to bottom right, #f0fdfa, #eff6ff)",
            }}
          >
            <div
              className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 rounded-tl-xl"
              style={{ borderColor: "var(--primary)" }}
            ></div>
            <div
              className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 rounded-tr-xl"
              style={{ borderColor: "var(--primary)" }}
            ></div>
            <div
              className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 rounded-bl-xl"
              style={{ borderColor: "var(--primary)" }}
            ></div>
            <div
              className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 rounded-br-xl"
              style={{ borderColor: "var(--primary)" }}
            ></div>

            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <div className="flex items-center justify-center overflow-hidden">
                  <img
                    src="https://i.ibb.co.com/0pxHczGY/Logo-Learn-Hub-3.png"
                    alt="Logo Platform"
                    className="h-28 w-auto max-w-[320px] object-contain drop-shadow-sm"
                    crossOrigin="anonymous"
                  />
                </div>
              </div>

              <div>
                <h2
                  className="text-2xl font-bold mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  Sertifikat Pelatihan
                </h2>
                <p
                  className="text-base font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Lavogan - Platform E-Learning
                </p>
              </div>
            </div>

            <div className="text-center py-2">
              <p
                className="text-base mb-2 font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                Diberikan kepada
              </p>
              <h1
                className="font-bold mb-3 tracking-wide"
                style={{ color: "var(--primary)", fontSize: "3.2rem" }}
              >
                {certificateData.name}
              </h1>
              <p
                className="text-base max-w-2xl mx-auto mb-2"
                style={{ color: "var(--text-secondary)" }}
              >
                Telah berhasil menyelesaikan program pelatihan
              </p>
              <h3
                className="text-2xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {certificateData.course}
              </h3>
            </div>

            <div className="space-y-6">
              <div
                className="pt-4 border-t"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex justify-center gap-16 text-sm md:text-base">
                  <div>
                    <p
                      className="text-xs md:text-sm font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Nomor Sertifikat
                    </p>
                    <p
                      className="font-bold mt-0.5 text-base"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {certificateData.number}
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-xs md:text-sm font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Tanggal Penyelesaian
                    </p>
                    <p
                      className="font-bold mt-0.5 text-base"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {certificateData.completionDate}
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-xs md:text-sm font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Tanggal Terbit
                    </p>
                    <p
                      className="font-bold mt-0.5 text-base"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {certificateData.issueDate}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-around pt-2">
                <div className="text-center">
                  <div
                    className="w-40 h-px mb-2 mx-auto"
                    style={{ backgroundColor: "var(--text-primary)" }}
                  ></div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Kepala Program
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className="w-40 h-px mb-2 mx-auto"
                    style={{ backgroundColor: "var(--text-primary)" }}
                  ></div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Direktur Lavogan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          onClick={handleDownloadCertificate}
          disabled={isDownloading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          {isDownloading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
          {isDownloading ? "Mengunduh..." : "Download Sertifikat"}
        </button>
        <button
          onClick={handleShareCertificate}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors"
          style={{ color: "var(--text-primary)" }}
        >
          <Share2 className="w-5 h-5" />
          Bagikan
        </button>
      </div>

      {/* Achievement Summary */}
      <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
        <h3 className="mb-4 font-bold" style={{ color: "var(--text-primary)" }}>
          Pencapaian
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p
              className="font-bold mb-1 text-2xl"
              style={{ color: "var(--primary)" }}
            >
              {completedModules}
            </p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Modul Selesai
            </p>
          </div>
          <div className="text-center">
            <p
              className="font-bold mb-1 text-2xl"
              style={{ color: "var(--success)" }}
            >
              {passedQuizzes}
            </p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Quiz Lulus
            </p>
          </div>
          <div className="text-center">
            <p
              className="font-bold mb-1 text-2xl"
              style={{ color: "var(--warning)" }}
            >
              {passingRate}
            </p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Tingkat Kelulusan
            </p>
          </div>
          <div className="text-center">
            <p
              className="font-bold mb-1 text-2xl"
              style={{ color: "var(--text-primary)" }}
            >
              {learningHours}
            </p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Jam Belajar
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
