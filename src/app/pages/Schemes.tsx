import { Link } from 'react-router';
import {
  Clock,
  BookOpen,
  Lock,
  CheckCircle2,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useState, useEffect } from 'react';
import { apiFetch } from '../../utils/api';
// import { trainingsData } from './TrainingData';

export function Schemes() {
  const [trainingsData, setTrainingsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTrainingId, setActiveTrainingId] = useState<string | null>(null);
  const [showChangeRequestModal, setShowChangeRequestModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const [selectedNewSchemeId, setSelectedNewSchemeId] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const [isUnderstood, setIsUnderstood] = useState(false);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchSchemes = apiFetch('/api/schemes').then(res => res.json());

    const fetchParticipant = userId
      ? apiFetch(`/api/participants/${userId}`).then(res => res.json())
      : Promise.resolve(null);

    Promise.all([fetchSchemes, fetchParticipant])
      .then(([schemesData, participantRes]) => {
        // Map backend Prisma model (Scheme/Section) to frontend mock data format
        const mappedData = (schemesData.data || []).map((scheme: any) => ({
          ...scheme,
          title: scheme.name,
          learningPath: scheme.sections?.map((section: any) => ({
            ...section,
            title: section.title,
            modules: section.modules?.map((m: any) => ({
              ...m,
              instructor: m.instructor || 'Instruktur Profesional'
            }))
          }))
        }));
        setTrainingsData(mappedData);

        if (participantRes && participantRes.data) {
          const schemeId = participantRes.data.scheme_id;
          setActiveTrainingId(schemeId ? String(schemeId) : null);
          setShowInfoModal(!schemeId);
        } else {
          setActiveTrainingId(null);
          setShowInfoModal(true);
        }

        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching data:', err);
        setLoading(false);
      });
  }, [userId]);

  // Mengambil data skema yang aktif
  const activeTraining = trainingsData.find((t) => String(t.id) === String(activeTrainingId));

  // Fungsi utilitas untuk menghitung total modul dinamis dari learningPath
  const getSchemeTotalModules = (scheme: any) => {
    if (!scheme?.learningPath) return 0;
    return scheme.learningPath.reduce((total: number, section: any) => total + (section.modules?.length || 0), 0);
  };

  // Fungsi pilih skema awal
  const handleSelectScheme = async (id: string) => {
    if (!userId) {
      alert('Anda belum login.');
      return;
    }

    try {
      const response = await apiFetch(`/api/participants/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheme_id: String(id) })
      });

      if (!response.ok) throw new Error('Gagal memilih skema');

      setActiveTrainingId(id);
    } catch (error) {
      console.error(error);
      alert('Gagal memilih skema');
    }
  };

  // Fungsi memproses pengajuan perubahan skema
  const handleSubmitChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedNewSchemeId) {
      alert('Silakan pilih skema baru terlebih dahulu.');
      return;
    }
    if (!changeReason.trim()) {
      alert('Silakan isi alasan perubahan skema.');
      return;
    }
    if (!isUnderstood) {
      alert('Anda harus menyetujui pernyataan pemahaman progress reset.');
      return;
    }
    if (!userId) {
      alert('Anda belum login.');
      return;
    }

    try {
      const response = await apiFetch(`/api/participants/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheme_id: String(selectedNewSchemeId), progress: 0 })
      });

      if (!response.ok) throw new Error('Gagal mengubah skema');

      setActiveTrainingId(selectedNewSchemeId);

      setShowChangeRequestModal(false);
      setSelectedNewSchemeId('');
      setChangeReason('');
      setIsUnderstood(false);

      alert('Perubahan skema berhasil dilakukan!');
    } catch (error) {
      console.error(error);
      alert('Gagal mengajukan perubahan skema');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-lg"
            style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">Aktif</span>
          </div>
        );
      case 'locked':
        return (
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-lg"
            style={{ backgroundColor: 'var(--muted)', color: 'var(--text-secondary)' }}
          >
            <Lock className="w-4 h-4" />
            <span className="text-sm font-medium">Terkunci</span>
          </div>
        );
      default:
        return (
          <div
            className="px-3 py-1 rounded-lg"
            style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
          >
            <span className="text-sm font-medium">Tersedia</span>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="page-content space-y-6 flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--primary)' }}></div>
      </div>
    );
  }

  return (
    <div className="page-content space-y-6">
      {/* Header */}
      <div>
        <h1 className="mb-2 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Pilih Skema Pelatihan
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Pilih satu skema pelatihan yang sesuai dengan minat dan tujuan karir Anda
        </p>
      </div>

      {/* Info Alert */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 p-4 rounded-xl border border-border" style={{ backgroundColor: 'var(--primary-light)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--primary)' }}>
            ℹ️ Anda hanya dapat memilih satu skema. Setelah memilih, skema lain akan terkunci. Gunakan tombol ajukan perubahan jika ingin mengganti.
          </p>
        </div>

        {activeTrainingId && (
          <button
            onClick={() => setShowChangeRequestModal(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors whitespace-nowrap"
            style={{ color: 'var(--text-primary)' }}
          >
            <RefreshCw className="w-5 h-5" />
            Ajukan Perubahan Skema
          </button>
        )}
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainingsData.map((scheme) => {
          let status = 'available';
          if (activeTrainingId !== null) {
            status = String(scheme.id) === String(activeTrainingId) ? 'active' : 'locked';
          }

          // Kalkulasi data dinamis dari struktur baru
          const totalModulesCount = getSchemeTotalModules(scheme);
          const firstInstructor = scheme.learningPath?.[0]?.modules?.[0]?.instructor || "Instruktur Profesional";
          const fallbackImage = `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800`;

          return (
            <div
              key={scheme.id}
              className={`bg-card rounded-xl border border-border overflow-hidden transition-all flex flex-col justify-between ${
                status === 'locked' ? 'opacity-60' : 'hover:shadow-lg'
              }`}
            >
              <div>
                {/* Image */}
                <div className="h-48 bg-muted relative overflow-hidden">
                  <ImageWithFallback src={fallbackImage} alt={scheme.title} className="w-full h-full object-cover" />
                  {status === 'locked' && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                      <Lock className="w-12 h-12 text-white" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-end">
                    {getStatusBadge(status)}
                  </div>

                  <div>
                    <h3 className="mb-2 line-clamp-2 font-semibold" style={{ color: 'var(--text-primary)' }} title={scheme.title}>
                      {scheme.title}
                    </h3>
                    <p className="text-sm line-clamp-2" style={{ color: 'var(--text-secondary)' }} title={scheme.description}>
                      {scheme.description}
                    </p>
                  </div>

                  {/* Instructor */}
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <User className="w-4 h-4" />
                    <span className="truncate">Instruktur: {firstInstructor}</span>
                  </div>

                  {/* Meta Info */}
                  <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{scheme.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span>{totalModulesCount} Modul</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0">
                {status === 'active' && (
                  <Link
                    to={`/training-info/${scheme.id}`}
                    className="block w-full px-4 py-3 rounded-xl font-medium text-center transition-colors text-sm"
                    style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                  >
                    Lihat Detail
                  </Link>
                )}

                {status === 'available' && (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to={`/training-info/${scheme.id}`}
                      className="px-4 py-3 rounded-xl font-medium text-center border border-border hover:bg-muted transition-colors text-sm flex items-center justify-center"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Lihat Detail
                    </Link>
                    <button
                      onClick={() => handleSelectScheme(scheme.id)}
                      className="px-4 py-3 rounded-xl font-medium text-center transition-colors hover:opacity-90 text-sm"
                      style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                    >
                      Pilih Skema
                    </button>
                  </div>
                )}

                {status === 'locked' && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      disabled
                      className="px-4 py-3 rounded-xl font-medium text-center border border-border text-sm opacity-50 cursor-not-allowed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Lihat Detail
                    </button>
                    <button
                      disabled
                      className="px-4 py-3 rounded-xl font-medium text-center cursor-not-allowed text-sm"
                      style={{ backgroundColor: 'var(--muted)', color: 'var(--text-secondary)' }}
                    >
                      Terkunci
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* POPUP AWAL: Informasi Pemilihan Skema */}
      {showInfoModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  Informasi Pemilihan Skema
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Harap dibaca sebelum memilih pelatihan
                </p>
              </div>
              <button
                onClick={() => setShowInfoModal(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Peserta disarankan memilih skema pelatihan yang sesuai dengan skema sertifikasi BNSP yang akan diambil.
              </p>
              <ul className="space-y-3">
                {[
                  'Pastikan skema pelatihan sesuai dengan bidang kompetensi yang dipilih.',
                  'Pelajari seluruh modul pembelajaran sebelum mengikuti asesmen.',
                  'Konsultasikan dengan instruktur jika masih ragu memilih skema.',
                  'Perubahan skema setelah pembelajaran dimulai memerlukan pengajuan form perubahan.',
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--primary)' }} />
                    <span style={{ color: 'var(--text-primary)' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 border-t border-border flex justify-end">
              <button
                onClick={() => setShowInfoModal(false)}
                className="px-6 py-3 rounded-xl font-medium transition-all hover:opacity-90 text-sm shadow-md"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
              >
                Saya Mengerti & Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Request Modal */}
      {showChangeRequestModal && activeTraining && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8">
          <form
            onSubmit={handleSubmitChangeRequest}
            className="bg-card rounded-xl border border-border max-w-2xl w-full overflow-hidden"
          >
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Ajukan Perubahan Skema</h2>
              <button
                type="button"
                onClick={() => setShowChangeRequestModal(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                  Skema Saat Ini
                </label>
                <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: 'var(--muted)' }}>
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{activeTraining.title}</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Progress: 0% (0/{getSchemeTotalModules(activeTraining)} modul)
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                  Skema Baru yang Diinginkan
                </label>
                <select
                  required
                  value={selectedNewSchemeId}
                  onChange={(e) => setSelectedNewSchemeId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
                  style={{ backgroundColor: 'var(--input-background)', color: 'var(--text-primary)', '--tw-ring-color': 'var(--ring)' } as React.CSSProperties}
                >
                  <option value="">Pilih skema baru...</option>
                  {trainingsData
                    .filter((t) => String(t.id) !== String(activeTrainingId))
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                  Alasan Perubahan
                </label>
                <textarea
                  required
                  rows={4}
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  placeholder="Jelaskan alasan Anda ingin mengubah skema..."
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 resize-none"
                  style={{ backgroundColor: 'var(--input-background)', color: 'var(--text-primary)', '--tw-ring-color': 'var(--ring)' } as React.CSSProperties}
                />
              </div>

              <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--warning-light)' }}>
                <span style={{ color: 'var(--warning)' }}>⚠️</span>
                <div className="flex-1">
                  <p className="font-medium mb-1" style={{ color: 'var(--warning)' }}>Perhatian</p>
                  <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    Dengan mengajukan perubahan skema, seluruh progress pembelajaran Anda pada skema saat ini akan direset.
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUnderstood}
                  onChange={(e) => setIsUnderstood(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded accent-[var(--primary)]"
                />
                <div>
                  <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Saya Memahami</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Saya memahami bahwa progress saya akan direset ke 0% pada skema yang baru.
                  </p>
                </div>
              </label>
            </div>

            <div className="p-6 border-t border-border flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowChangeRequestModal(false)}
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl font-medium transition-colors hover:opacity-90"
                style={{ backgroundColor: 'var(--warning)', color: 'var(--warning-foreground)' }}
              >
                Ajukan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
