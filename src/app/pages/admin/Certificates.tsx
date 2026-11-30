import { useState, useEffect } from "react";
import {
  Search,
  Download,
  Eye,
  Award,
  Calendar,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../../utils/api";

interface Certificate {
  id: number;
  number: string;
  participant: string;
  email: string;
  scheme: string;
  issueDate: string;
}

interface TabItem {
  id: string;
  label: string;
  count: number;
}

export function AdminCertificates() {
  const [selectedTab, setSelectedTab] = useState<string>("issued");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [tabs, setTabs] = useState<TabItem[]>([
    { id: "issued", label: "Sertifikat Diterbitkan", count: 0 },
    { id: "template", label: "Template Sertifikat", count: 1 },
  ]);

  // --- STATE UNTUK TEMPLATE SERTIFIKAT ---
  const [platformName, setPlatformName] = useState<string>(
    "Lavogan - Platform E-Learning",
  );
  const [borderColor, setBorderColor] = useState<string>("#0EA5A4");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const defaultLogoUrl = "https://i.ibb.co.com/0pxHczGY/Logo-Learn-Hub-3.png";
  const [logoPreview, setLogoPreview] = useState<string | null>(defaultLogoUrl);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fetchCertificates = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/certificates");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];

      const formattedList = list.map((cert: any) => ({
        id: cert.id,
        number: cert.certificate_number,
        participant: cert.participant?.name || "-",
        email: cert.participant?.email || "-",
        scheme: cert.scheme?.name || "-",
        issueDate: cert.issue_date
          ? new Date(cert.issue_date).toLocaleDateString("id-ID")
          : "-",
      }));

      setCertificates(formattedList);
      setTabs([
        {
          id: "issued",
          label: "Sertifikat Diterbitkan",
          count: formattedList.length,
        },
        { id: "template", label: "Template Sertifikat", count: 1 },
      ]);
    } catch (error) {
      console.error("Error fetching certificates:", error);
      toast.error("Gagal memuat data sertifikat");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus sertifikat ini?")) {
      try {
        const res = await apiFetch(`/api/certificates/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          fetchCertificates();
          toast.success("Sertifikat berhasil dihapus");
        } else {
          toast.error("Gagal menghapus sertifikat");
        }
      } catch (error) {
        console.error("Error deleting certificate:", error);
        toast.error("Terjadi kesalahan pada server");
      }
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveTemplate = async () => {
    if (!platformName.trim()) {
      toast.error("Nama platform tidak boleh kosong");
      return;
    }

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("platformName", platformName.trim());
      formData.append("borderColor", borderColor);
      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await apiFetch("/api/certificates/template", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Gagal menyimpan template");

      toast.success("Template sertifikat berhasil disimpan!");
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error("Terjadi kesalahan saat menyimpan template.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetTemplate = () => {
    setPlatformName("Lavogan - Platform E-Learning");
    setBorderColor("#0EA5A4");
    setLogoFile(null);
    setLogoPreview(defaultLogoUrl);
    toast.info("Template di-reset ke pengaturan awal");
  };

  if (isLoading) {
    return (
      <div className="page-content flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-gray-500">Memuat data sertifikat...</p>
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
            Management Sertifikat
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Kelola template dan riwayat penerbitan sertifikat
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-3 font-medium transition-colors relative ${
              selectedTab === tab.id ? "" : "opacity-60"
            }`}
            style={{ color: "var(--text-primary)" }}
          >
            {tab.label}
            <span
              className="ml-2 px-2 py-0.5 rounded-lg text-xs"
              style={{
                backgroundColor:
                  selectedTab === tab.id
                    ? "var(--primary-light)"
                    : "var(--muted)",
                color:
                  selectedTab === tab.id
                    ? "var(--primary)"
                    : "var(--text-secondary)",
              }}
            >
              {tab.count}
            </span>
            {selectedTab === tab.id && (
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ backgroundColor: "var(--primary)" }}
              ></div>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {selectedTab === "issued" ? (
        <div className="space-y-6">
          {/* Search & Filter */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                style={{ color: "var(--text-tertiary)" }}
              />
              <input
                type="text"
                placeholder="Cari sertifikat berdasarkan nomor atau nama peserta..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
                style={
                  {
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                    "--tw-ring-color": "var(--ring)",
                  } as React.CSSProperties
                }
              />
            </div>
            <button
              className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors text-sm"
              style={{ color: "var(--text-primary)" }}
            >
              Export PDF
            </button>
          </div>

          {/* Certificates Table */}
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
                      className="text-left p-4 font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Nomor Sertifikat
                    </th>
                    <th
                      className="text-left p-4 font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Peserta
                    </th>
                    <th
                      className="text-left p-4 font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Skema
                    </th>
                    <th
                      className="text-left p-4 font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Tanggal Terbit
                    </th>
                    <th
                      className="text-left p-4 font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.length > 0 ? (
                    certificates.map((cert) => (
                      <tr
                        key={cert.id}
                        className="border-b hover:bg-muted/50 transition-colors"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td className="p-4">
                          <p
                            className="font-medium text-sm"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {cert.number}
                          </p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: "var(--primary-light)",
                              }}
                            >
                              <span
                                className="font-semibold text-xs"
                                style={{ color: "var(--primary)" }}
                              >
                                {cert.participant !== "-"
                                  ? cert.participant
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .substring(0, 2)
                                      .toUpperCase()
                                  : "?"}
                              </span>
                            </div>
                            <div>
                              <p
                                className="font-medium text-sm"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {cert.participant}
                              </p>
                              <p
                                className="text-xs"
                                style={{ color: "var(--text-secondary)" }}
                              >
                                {cert.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <p
                            className="text-sm"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {cert.scheme}
                          </p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar
                              className="w-4 h-4"
                              style={{ color: "var(--text-tertiary)" }}
                            />
                            <span
                              className="text-sm"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {cert.issueDate}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="p-2 rounded-lg hover:bg-muted text-gray-500 transition-colors"
                              title="Preview"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 rounded-lg hover:bg-muted text-gray-500 transition-colors"
                              title="Download"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(cert.id)}
                              className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-12 text-center text-gray-500"
                      >
                        Belum ada sertifikat yang diterbitkan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Template Editor */}
          <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <h3
              className="mb-4 text-lg font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Template Sertifikat
            </h3>

            {/* Preview Live */}
            <div
              className="bg-gradient-to-br from-teal-50 to-blue-50 rounded-xl border-4 p-12 relative mb-6 transition-colors shadow-sm"
              style={{ borderColor: borderColor }}
            >
              <div
                className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 rounded-tl-xl"
                style={{ borderColor: borderColor }}
              ></div>
              <div
                className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 rounded-tr-xl"
                style={{ borderColor: borderColor }}
              ></div>
              <div
                className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 rounded-bl-xl"
                style={{ borderColor: borderColor }}
              ></div>
              <div
                className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 rounded-br-xl"
                style={{ borderColor: borderColor }}
              ></div>

              <div className="text-center space-y-6">
                <div className="flex justify-center mb-1">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      className="h-28 w-auto max-w-[300px] object-contain drop-shadow-sm -mb-2"
                    />
                  ) : (
                    <div
                      className="w-36 h-36 rounded-full flex items-center justify-center shadow-md mb-2"
                      style={{ backgroundColor: borderColor }}
                    >
                      <Award className="w-20 h-20 text-white" />
                    </div>
                  )}
                </div>

                <div>
                  <h2
                    className="mb-2 text-xl font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Sertifikat Pelatihan
                  </h2>
                  <p
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {platformName}
                  </p>
                </div>

                <div className="py-6">
                  <p
                    className="text-sm mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Diberikan kepada
                  </p>
                  <h1
                    className="mb-6 font-bold"
                    style={{ color: borderColor, fontSize: "2.5rem" }}
                  >
                    [Nama Peserta]
                  </h1>
                  <p
                    className="max-w-2xl mx-auto text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Telah berhasil menyelesaikan program pelatihan
                  </p>
                  <h3
                    className="mt-4 text-lg font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    [Nama Skema]
                  </h3>
                </div>

                <div
                  className="pt-6 border-t-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="flex justify-center gap-12 text-sm">
                    <div>
                      <p style={{ color: "var(--text-secondary)" }}>
                        Nomor Sertifikat
                      </p>
                      <p
                        className="font-semibold mt-1"
                        style={{ color: "var(--text-primary)" }}
                      >
                        [CERT-NUMBER]
                      </p>
                    </div>
                    <div>
                      <p style={{ color: "var(--text-secondary)" }}>
                        Tanggal Terbit
                      </p>
                      <p
                        className="font-semibold mt-1"
                        style={{ color: "var(--text-primary)" }}
                      >
                        [DATE]
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Template Settings Input */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Nama Platform
                </label>
                <input
                  type="text"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="Contoh: Lavogan Academy"
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
                  style={
                    {
                      backgroundColor: "var(--input-background)",
                      color: "var(--text-primary)",
                      "--tw-ring-color": "var(--ring)",
                    } as React.CSSProperties
                  }
                />
              </div>

              <div>
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Warna Tema (Border & Teks)
                </label>
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="w-full h-12 p-1 rounded-xl border border-input-border cursor-pointer bg-card"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label
                  className="block text-sm mb-2 font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Logo Platform (.png / .jpg)
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleLogoChange}
                  className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer text-sm"
                  style={{
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleResetTemplate}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Reset
              </button>
              <button
                onClick={handleSaveTemplate}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 text-sm shadow-sm"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving ? "Menyimpan..." : "Simpan Template"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
