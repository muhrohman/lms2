import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { Clock, BookOpen, Award, CheckCircle2, Circle, PlayCircle } from 'lucide-react';
import { apiFetch } from '../../utils/api';
// import { trainingsData } from './TrainingData';

export function TrainingInfo() {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const [showStartPopup, setShowStartPopup] = useState(false);
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);

  const [training, setTraining] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);

  const handleEnroll = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('User ID tidak ditemukan. Silakan login kembali.');
      return;
    }

    setIsEnrolling(true);
    try {
      const res = await apiFetch(`/api/participants/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ scheme_id: String(training.id), progress: 0 })
      });

      if (res.ok) {
        setShowStartPopup(true);
      } else {
        alert('Gagal mendaftar pelatihan. Silakan coba lagi.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsEnrolling(false);
    }
  };

  // 1. Sinkronisasi Data (Baca dari URL atau API Participant)
  const { id } = useParams();

  // Cari data pelatihan berdasarkan ID
  useEffect(() => {
    const fetchTrainingData = async () => {
      setLoading(true);
      try {
        let targetId = id;
        const userId = localStorage.getItem('userId');
        let enrolledSchemeId = null;

        if (userId) {
          const participantRes = await apiFetch(`/api/participants/${userId}`);
          if (participantRes.ok) {
            const participantData = await participantRes.json();
            if (participantData?.data?.scheme_id) {
              enrolledSchemeId = String(participantData.data.scheme_id);
              if (!targetId) {
                targetId = enrolledSchemeId;
              }
            }
          }
        }

        if (targetId) {
          if (enrolledSchemeId === targetId) {
            setIsAlreadyEnrolled(true);
          }

          const res = await apiFetch(`/api/schemes/${targetId}`);
          const data = await res.json();
          if (data.data) {
             const scheme = data.data;
             const mappedTraining = {
                ...scheme,
                title: scheme.name,
                learningPath: scheme.sections?.map((section: any) => ({
                   ...section,
                   title: section.title,
                   modules: section.modules?.map((m: any) => ({
                      ...m,
                      instructor: m.instructor || 'Instruktur Profesional',
                   }))
                })) || []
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

  if (loading) return (
      <div className="page-content space-y-6 flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--primary)' }}></div>
      </div>
  );

  if (!training) return <div className="page-content text-center">Data skema tidak ditemukan.</div>;

  // 2. Menghitung total modul dinamis dari struktur array yang baru
  const totalModulesCount = training.learningPath?.reduce(
    (total, section) => total + (section.modules?.length || 0), 0
  ) || 0;

  return (
    <div className="page-content space-y-6 relative">
      {/* Back Button */}
      <Link to="/schemes" className="inline-flex items-center gap-2 hover:underline" style={{ color: 'var(--primary)' }}>
        <span>←</span>
        <span>Kembali ke Daftar Skema</span>
      </Link>

      {/* Header with Thumbnail */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
          <div className="text-center text-white px-4">
            <Award className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-bold">{training.title}</h1>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Meta Info */}
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
              <Clock className="w-5 h-5" />
              <span>Durasi: {training.duration}</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
              <BookOpen className="w-5 h-5" />
              <span>{totalModulesCount} Modul Materi</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
              <Award className="w-5 h-5" />
              <span>Sertifikat Kompetensi</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-3 font-semibold" style={{ color: 'var(--text-primary)' }}>Deskripsi Pelatihan</h3>
            <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {training.description}
            </p>
          </div>

          {/* Learning Path Preview */}
          <div>
            <h3 className="mb-3 font-semibold" style={{ color: 'var(--text-primary)' }}>Learning Path & Kompetensi</h3>
            <div className="space-y-3">
              {training.learningPath.map((section, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{section.title}</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {section.modules?.length || 0} Materi Pembelajaran
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--border)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div className="p-6 rounded-xl" style={{ backgroundColor: 'var(--warning-light)' }}>
            <h3 className="mb-3 font-semibold" style={{ color: 'var(--text-primary)' }}>Persyaratan Mendapatkan Sertifikat</h3>
            <ul className="space-y-2">
              {[
                `Menyelesaikan semua ${totalModulesCount} modul pembelajaran`,
                'Lulus quiz di setiap modul dengan nilai minimal standar',
                'Mengikuti seluruh pelatihan sampai selesai',
                'Mengumpulkan portofolio / tugas akhir praktik',
              ].map((req, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span style={{ color: 'var(--warning)' }}>•</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Agreement */}
          <div className="p-6 rounded-xl border border-border bg-card">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isAlreadyEnrolled ? true : agreed}
                disabled={isAlreadyEnrolled}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded accent-[var(--primary)]"
              />
              <div>
                <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Persetujuan Komitmen</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Saya memahami dan menyetujui semua persyaratan pelatihan. Saya berkomitmen untuk
                  mengikuti pelatihan dengan serius dan menyelesaikan semua materi yang diberikan demi kelancaran sertifikasi.
                </p>
              </div>
            </label>
          </div>

          {/* Action Button */}
          <div className="flex justify-end pt-4">
            {isAlreadyEnrolled ? (
              <button
                onClick={() => navigate('/learning')}
                className="px-8 py-3.5 rounded-xl font-bold transition-all shadow-sm hover:opacity-90 hover:shadow-md hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
              >
                Lanjutkan Pelatihan
              </button>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={!agreed || isEnrolling}
                className={`px-8 py-3.5 rounded-xl font-bold transition-all shadow-sm ${
                  agreed && !isEnrolling ? 'hover:opacity-90 hover:shadow-md hover:-translate-y-0.5' : 'pointer-events-none opacity-50'
                }`}
                style={
                  agreed
                    ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }
                    : { backgroundColor: 'var(--muted)', color: 'var(--text-secondary)' }
                }
              >
                {isEnrolling ? 'Menyimpan...' : 'Setujui & Mulai Pelatihan'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* POPUP CTA: Mulai Belajar */}
      {showStartPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-card rounded-2xl border border-border max-w-sm w-full shadow-2xl text-center overflow-hidden">
            <div className="p-8">
              {/* Icon Visual */}
              <div
                className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-6"
                style={{ backgroundColor: 'var(--success-light)' }}
              >
                <CheckCircle2 className="w-8 h-8" style={{ color: 'var(--success)' }} />
              </div>

              {/* Teks Konfirmasi */}
              <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Pendaftaran Berhasil!
              </h3>
              <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Anda telah menyetujui persyaratan. Siap untuk mulai mempelajari <b>{totalModulesCount} materi</b> di skema <b>{training.title}</b>?
              </p>

              {/* Tombol Aksi */}
              <div className="space-y-3">
                <Link
                  to="/learning"
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 rounded-xl font-bold transition-all hover:opacity-90 shadow-md hover:scale-[1.02]"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  Mulai Belajar Sekarang
                  <PlayCircle className="w-5 h-5" />
                </Link>

                <button
                  onClick={() => setShowStartPopup(false)}
                  className="w-full px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-muted transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Nanti Saja
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
