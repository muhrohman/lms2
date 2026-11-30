import { useState, useEffect } from 'react';
import { User, GraduationCap, Award, Briefcase, Star, Languages, Trophy, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { apiFetch } from '../../utils/api';


export function Profile() {
  const [activeTab, setActiveTab] = useState('biodata');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [participantData, setParticipantData] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        let userId = localStorage.getItem('userId');
        if (!userId) {
          const token = localStorage.getItem('token');
          if (token) {
            try {
              const payload = JSON.parse(atob(token.split('.')[1]));
              if (payload.id) {
                userId = payload.id.toString();
                localStorage.setItem('userId', userId);
              }
            } catch (e) {
              console.error('Invalid token payload');
            }
          }
        }
        if (!userId) return;

        const response = await apiFetch(`/api/participants/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch');

        const resJson = await response.json();
        const data = resJson.data || resJson;
        setParticipantData({
          ...data,
          educations: data.educations || [],
          trainings: data.trainings || [],
          certifications: data.certifications || [],
          experiences: data.experiences || [],
          skills: data.skills || [],
          achievements: data.achievements || [],
          languages: data.languages || [],
          gender: data.gender || '',
          address: data.address || '',
          domicile: data.domicile || '',
          phone: data.phone || ''
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let userId = localStorage.getItem('userId');
      if (!userId) {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.id) userId = payload.id.toString();
          } catch(e) {}
        }
      }
      if (!userId) {
        alert('Gagal menyimpan: ID tidak ditemukan. Mohon logout dan login kembali.');
        return;
      }

      const response = await apiFetch(`/api/participants/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(participantData),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.details || err.error || 'Failed to save');
      }

      const resJson = await response.json();
      const updatedData = resJson.data || resJson;
      setParticipantData(updatedData);
      if (updatedData.name) {
        localStorage.setItem('userName', updatedData.name);
      }
      setIsEditing(false);
      alert('Profil berhasil disimpan!');
    } catch (error: any) {
      console.error('Error saving profile:', error);
      alert('Gagal menyimpan profil: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDataChange = (field: string, value: any) => {
    setParticipantData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayChange = (field: string, index: number, key: string, value: any) => {
    const newArray = [...(participantData?.[field] || [])];
    if (key) {
      newArray[index] = { ...newArray[index], [key]: value };
    } else {
      newArray[index] = value;
    }
    handleDataChange(field, newArray);
  };

  const addArrayItem = (field: string, defaultItem: any) => {
    handleDataChange(field, [...(participantData?.[field] || []), defaultItem]);
  };

  const removeArrayItem = (field: string, index: number) => {
    const newArray = [...(participantData?.[field] || [])];
    newArray.splice(index, 1);
    handleDataChange(field, newArray);
  };

  const tabs = [
    { id: 'biodata', label: 'Biodata', icon: User },
    { id: 'educations', label: 'Pendidikan', icon: GraduationCap },
    { id: 'trainings', label: 'Pelatihan', icon: Award },
    { id: 'certifications', label: 'Sertifikasi', icon: Award },
    { id: 'experiences', label: 'Pengalaman', icon: Briefcase },
    { id: 'skills', label: 'Keterampilan', icon: Star },
    { id: 'achievements', label: 'Pencapaian', icon: Trophy },
    { id: 'languages', label: 'Bahasa', icon: Languages },
  ];

  if (isLoading) {
    return <div className="page-content flex justify-center"><p>Loading profile...</p></div>;
  }

  return (
    <div className="page-content space-y-6">
      {/* Header with Avatar and Actions */}
      <div className="bg-card p-8 rounded-xl border border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            {(localStorage.getItem('userName') || 'JD').substring(0,2).toUpperCase()}
          </div>
          <div className="flex-1 mt-2">
            <h1 className="mb-2 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{localStorage.getItem('userName') || 'Peserta'}</h1>
            <p className="mb-1" style={{ color: 'var(--text-secondary)' }}>{localStorage.getItem('userEmail') || 'peserta@email.com'}</p>
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Peserta Pelatihan</p>
          </div>
        </div>

        <div className="flex gap-3 mt-4 md:mt-0 w-full md:w-auto">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors w-full md:w-auto justify-center"
              >
                <X className="w-4 h-4" />
                <span>Batal</span>
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-white transition-colors w-full md:w-auto justify-center"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Menyimpan...' : 'Simpan'}</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-white transition-colors w-full md:w-auto justify-center"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Profil</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
                activeTab === tab.id ? '' : 'border border-border hover:bg-muted'
              }`}
              style={
                activeTab === tab.id
                  ? { backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'biodata' && (
        <div className="bg-card p-6 rounded-xl border border-border space-y-6">
          <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Informasi Pribadi</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Nama Lengkap</label>
              <input
                type="text"
                value={participantData?.name || localStorage.getItem('userName') || ''}
                onChange={(e) => setParticipantData((prev: any) => ({ ...prev, name: e.target.value }))}
                disabled={!isEditing}
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:border-primary"
                style={!isEditing ? { backgroundColor: 'var(--muted)', color: 'var(--text-primary)' } : { backgroundColor: 'transparent', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Jenis Kelamin</label>
              <select
                value={(participantData?.gender || '')}
                onChange={(e) => handleDataChange('gender', e.target.value)}
                disabled={!isEditing}
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:border-primary"
                style={!isEditing ? { backgroundColor: 'var(--muted)', color: 'var(--text-primary)', appearance: 'none' } : { backgroundColor: 'transparent', color: 'var(--text-primary)' }}
              >
                <option value="">Pilih Jenis Kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Email</label>
              <input
                type="email"
                value={localStorage.getItem('userEmail') || 'peserta@email.com'}
                disabled
                className="w-full px-4 py-3 rounded-xl border border-input-border"
                style={{ backgroundColor: 'var(--muted)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Telepon</label>
              <input
                type="tel"
                value={(participantData?.phone || '')}
                onChange={(e) => handleDataChange('phone', e.target.value)}
                disabled={!isEditing}
                placeholder="Contoh: +62 812..."
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:border-primary"
                style={!isEditing ? { backgroundColor: 'var(--muted)', color: 'var(--text-primary)' } : { backgroundColor: 'transparent', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Alamat</label>
              <textarea
                rows={3}
                value={(participantData?.address || '')}
                onChange={(e) => handleDataChange('address', e.target.value)}
                disabled={!isEditing}
                placeholder="Alamat lengkap..."
                className="w-full px-4 py-3 rounded-xl border border-input-border resize-none focus:outline-none focus:border-primary"
                style={!isEditing ? { backgroundColor: 'var(--muted)', color: 'var(--text-primary)' } : { backgroundColor: 'transparent', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Alamat Domisili</label>
              <textarea
                rows={3}
                value={(participantData?.domicile || '')}
                onChange={(e) => handleDataChange('domicile', e.target.value)}
                disabled={!isEditing}
                placeholder="Alamat domisili saat ini..."
                className="w-full px-4 py-3 rounded-xl border border-input-border resize-none focus:outline-none focus:border-primary"
                style={!isEditing ? { backgroundColor: 'var(--muted)', color: 'var(--text-primary)' } : { backgroundColor: 'transparent', color: 'var(--text-primary)' }}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'educations' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Riwayat Pendidikan</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('educations', { level: '', institution: '', nim: '', graduation: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.educations || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data pendidikan.</p>
            ) : (
              (participantData?.educations || []).map((edu: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tingkat (S1/SMA/dll)</label>
                        <input
                          type="text"
                          value={edu.level}
                          onChange={(e) => handleArrayChange('educations', index, 'level', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Institusi</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleArrayChange('educations', index, 'institution', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>NIM/NIK</label>
                        <input
                          type="text"
                          value={edu.nim}
                          onChange={(e) => handleArrayChange('educations', index, 'nim', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tanggal Lulus</label>
                        <input
                          type="date"
                          value={edu.graduation}
                          onChange={(e) => handleArrayChange('educations', index, 'graduation', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('educations', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{edu.level}</h4>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>{edu.institution}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>NIM/NIK: {edu.nim}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Lulus: {edu.graduation}</p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'trainings' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Riwayat Pelatihan</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('trainings', { institution: '', program: '', major: '', year: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.trainings || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data pelatihan.</p>
            ) : (
              (participantData?.trainings || []).map((training: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Program</label>
                        <input
                          type="text"
                          value={training.program}
                          onChange={(e) => handleArrayChange('trainings', index, 'program', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Institusi</label>
                        <input
                          type="text"
                          value={training.institution}
                          onChange={(e) => handleArrayChange('trainings', index, 'institution', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Kejuruan</label>
                        <input
                          type="text"
                          value={training.major}
                          onChange={(e) => handleArrayChange('trainings', index, 'major', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tanggal Pelaksanaan</label>
                        <input
                          type="date"
                          value={training.year}
                          onChange={(e) => handleArrayChange('trainings', index, 'year', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('trainings', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{training.program}</h4>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>{training.institution}</p>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-tertiary)' }}>Kejuruan: {training.major}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Tahun: {training.year}</p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'certifications' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Riwayat Sertifikasi</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('certifications', { institution: '', program: '', major: '', year: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.certifications || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data sertifikasi.</p>
            ) : (
              (participantData?.certifications || []).map((cert: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Program</label>
                        <input
                          type="text"
                          value={cert.program}
                          onChange={(e) => handleArrayChange('certifications', index, 'program', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Institusi</label>
                        <input
                          type="text"
                          value={cert.institution}
                          onChange={(e) => handleArrayChange('certifications', index, 'institution', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Kejuruan</label>
                        <input
                          type="text"
                          value={cert.major}
                          onChange={(e) => handleArrayChange('certifications', index, 'major', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tanggal Sertifikasi</label>
                        <input
                          type="date"
                          value={cert.year}
                          onChange={(e) => handleArrayChange('certifications', index, 'year', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('certifications', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{cert.program}</h4>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>{cert.institution}</p>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-tertiary)' }}>Kejuruan: {cert.major}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Tahun: {cert.year}</p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'experiences' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Pengalaman Kerja</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('experiences', { year: '', company: '', position: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.experiences || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data pengalaman kerja.</p>
            ) : (
              (participantData?.experiences || []).map((exp: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Posisi</label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => handleArrayChange('experiences', index, 'position', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Perusahaan</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => handleArrayChange('experiences', index, 'company', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tahun (Mis: 2020 - Sekarang)</label>
                        <input
                          type="text"
                          value={exp.year}
                          onChange={(e) => handleArrayChange('experiences', index, 'year', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('experiences', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{exp.position}</h4>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>{exp.company}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Tahun: {exp.year}</p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Keterampilan</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('skills', { name: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {(participantData?.skills || []).length === 0 ? (
              <p className="text-center py-4 w-full" style={{ color: 'var(--text-tertiary)' }}>Belum ada data keterampilan.</p>
            ) : (
              (participantData?.skills || []).map((skill: any, index: number) => (
                <div key={index} className="relative flex items-center">
                  {isEditing ? (
                    <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                      <input
                        type="text"
                        value={skill.name}
                        onChange={(e) => handleArrayChange('skills', index, 'name', e.target.value)}
                        className="px-2 py-1 rounded-md border border-input-border text-sm w-32 focus:outline-none focus:border-primary"
                        style={{ backgroundColor: 'transparent', color: 'var(--text-primary)' }}
                        placeholder="Keterampilan..."
                      />
                      <button
                        onClick={() => removeArrayItem('skills', index)}
                        className="text-red-500 hover:bg-red-50 p-1 rounded-md"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span
                      className="px-4 py-2 rounded-xl font-medium"
                      style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
                    >
                      {typeof skill === 'string' ? skill : (skill.name !== undefined ? skill.name : '')}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Pencapaian</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('achievements', { year: '', name: '', organizer: '', date: '' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.achievements || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data pencapaian.</p>
            ) : (
              (participantData?.achievements || []).map((achievement: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Nama Pencapaian</label>
                        <input
                          type="text"
                          value={achievement.name}
                          onChange={(e) => handleArrayChange('achievements', index, 'name', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Penyelenggara</label>
                        <input
                          type="text"
                          value={achievement.organizer}
                          onChange={(e) => handleArrayChange('achievements', index, 'organizer', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tanggal</label>
                        <input
                          type="date"
                          value={achievement.date}
                          onChange={(e) => handleArrayChange('achievements', index, 'date', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('achievements', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{achievement.name}</h4>
                      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Penyelenggara: {achievement.organizer}</p>
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>{achievement.date}</p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'languages' && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Kemampuan Bahasa</h3>
            {isEditing && (
              <button
                onClick={() => addArrayItem('languages', { language: '', level: 'Beginner' })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(participantData?.languages || []).length === 0 ? (
              <p className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Belum ada data bahasa.</p>
            ) : (
              (participantData?.languages || []).map((lang: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-border relative">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Bahasa</label>
                        <input
                          type="text"
                          value={lang.language}
                          onChange={(e) => handleArrayChange('languages', index, 'language', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Tingkat (Beginner/Intermediate/Advanced/Native)</label>
                        <input
                          type="text"
                          value={lang.level}
                          onChange={(e) => handleArrayChange('languages', index, 'level', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-input-border text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeArrayItem('languages', index)}
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{lang.language}</h4>
                      <span
                        className="px-3 py-1 rounded-lg text-sm font-medium inline-block"
                        style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}
                      >
                        {lang.level}
                      </span>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
