import { useState, useEffect } from "react";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../../utils/api";

export function Settings() {
  const [platformName, setPlatformName] = useState("LearnHub");
  const [tagline, setTagline] = useState(
    "Platform E-Learning dan Sertifikasi Kompetensi",
  );
  const [description, setDescription] = useState(
    "LearnHub adalah platform e-learning modern yang menyediakan berbagai skema pelatihan dan sertifikasi kompetensi profesional.",
  );

  // State untuk Logo & Favicon
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);

  const [primaryColor, setPrimaryColor] = useState("#0EA5A4");
  const [isSaving, setIsSaving] = useState(false);

  // Ambil data pengaturan dari backend saat halaman dimuat
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await apiFetch("/api/settings");
        const json = await res.json();
        if (json.success && json.data) {
          setPlatformName(json.data.platformName || "LearnHub");
          setTagline(json.data.tagline || "");
          setDescription(json.data.description || "");
          setPrimaryColor(json.data.primaryColor || "#0EA5A4");
        }
      } catch (error) {
        console.error("Gagal memuat pengaturan:", error);
      }
    };
    fetchSettings();

    // Muat logo dari localStorage jika ada
    const savedLogo = localStorage.getItem("platformLogo");
    if (savedLogo) setLogoPreview(savedLogo);
  }, []);

  // Handler Upload Logo (Menggunakan FileReader ke Base64)
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);

      // Gunakan FileReader untuk mengubah file menjadi Base64 permanen
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogoPreview(base64String);
        // Simpan Base64 ke localStorage (permanen, tidak akan expired)
        localStorage.setItem("platformLogo", base64String);
        toast.success("Logo berhasil dipilih & disimpan!");
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler Upload Favicon
  const handleFaviconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFaviconFile(file);
      const faviconUrl = URL.createObjectURL(file);
      setFaviconPreview(faviconUrl);

      // Ubah favicon tab browser seketika saat dipilih
      const link: HTMLLinkElement | null =
        document.querySelector("link[rel*='icon']") ||
        document.createElement("link");
      link.type = "image/x-icon";
      link.rel = "shortcut icon";
      link.href = faviconUrl;
      document.getElementsByTagName("head")[0].appendChild(link);

      toast.success("Favicon berhasil dipilih & diterapkan");
    }
  };

  // Handler Tombol Simpan
  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("platformName", platformName);
      formData.append("tagline", tagline);
      formData.append("description", description);
      formData.append("primaryColor", primaryColor);

      if (logoFile) {
        formData.append("logo", logoFile);
      }
      if (faviconFile) {
        formData.append("favicon", faviconFile);
      }

      const response = await apiFetch("/api/settings", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Gagal menyimpan pengaturan");

      localStorage.setItem("platformName", platformName);
      toast.success("Pengaturan platform berhasil disimpan!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error(
        "Terjadi kesalahan saat menyimpan pengaturan. Pastikan endpoint backend aktif.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-content space-y-6">
      {/* Header */}
      <div>
        <h1 className="mb-2" style={{ color: "var(--text-primary)" }}>
          Settings
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Kelola pengaturan platform dan informasi kontak
        </p>
      </div>

      {/* Platform Information */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="mb-4" style={{ color: "var(--text-primary)" }}>
          Informasi Platform
        </h3>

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
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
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
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
            />
          </div>

          <div className="md:col-span-2">
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Deskripsi Platform
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 resize-none"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
            />
          </div>
        </div>
      </div>

      {/* Branding */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="mb-4" style={{ color: "var(--text-primary)" }}>
          Branding
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo Upload */}
          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Logo Platform
            </label>
            <div
              className="border-2 border-dashed rounded-xl p-6"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center font-bold overflow-hidden bg-muted">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span
                      style={{ color: "var(--primary)", fontSize: "1.2rem" }}
                    >
                      LH
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className="text-sm mb-1 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Logo Saat Ini
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Recommended: 512x512px PNG
                  </p>
                </div>
                <label
                  className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors flex items-center gap-2 cursor-pointer"
                  style={{ color: "var(--text-primary)" }}
                >
                  <Upload className="w-4 h-4" />
                  Upload
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Favicon Upload */}
          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Favicon
            </label>
            <div
              className="border-2 border-dashed rounded-xl p-6"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg flex items-center justify-center font-bold text-sm overflow-hidden bg-muted">
                  {faviconPreview ? (
                    <img
                      src={faviconPreview}
                      alt="Favicon"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span style={{ color: "var(--primary)" }}>LH</span>
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className="text-sm mb-1 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Favicon Saat Ini
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Recommended: 32x32px PNG/ICO
                  </p>
                </div>
                <label
                  className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors flex items-center gap-2 cursor-pointer"
                  style={{ color: "var(--text-primary)" }}
                >
                  <Upload className="w-4 h-4" />
                  Upload
                  <input
                    type="file"
                    accept="image/png, image/x-icon, image/ico"
                    onChange={handleFaviconChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Primary Color */}
          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Warna Utama (Primary)
            </label>
            <div className="flex gap-3">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-16 h-12 rounded-xl border border-input-border cursor-pointer p-1"
              />
              <input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 font-mono"
                style={
                  {
                    backgroundColor: "var(--input-background)",
                    color: "var(--text-primary)",
                    "--tw-ring-color": "var(--ring)",
                  } as React.CSSProperties
                }
              />
            </div>
          </div>

          {/* Font */}
          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Font Family
            </label>
            <select
              defaultValue="plus-jakarta-sans"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
            >
              <option value="plus-jakarta-sans">Plus Jakarta Sans</option>
              <option value="inter">Inter</option>
              <option value="poppins">Poppins</option>
              <option value="roboto">Roboto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => toast.info("Form dikembalikan ke semula")}
          disabled={isSaving}
          className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors"
          style={{ color: "var(--text-primary)" }}
        >
          Reset ke Default
        </button>
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          <Save className="w-5 h-5" />
          {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </div>
  );
}
