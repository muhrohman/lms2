import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { UserPlus } from "lucide-react";
import { apiFetch } from "../../utils/api";
import { getDashboardPath } from "../../utils/auth";

export function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Default logo ImgBB sebagai cadangan utama jika backend belum mengirimkan data
  const defaultLogo = "https://i.ibb.co.com/vMpqxF7/LEARNHUB.png";

  // State untuk menyimpan logo dan nama platform dari server
  const [platformData, setPlatformData] = useState({
    name: "LearnHub",
    logoUrl: defaultLogo,
    tagline: "Mulai Perjalanan Belajar Anda",
  });

  useEffect(() => {
    // Jika user sudah login, arahkan ke dashboard
    const userRole = localStorage.getItem("userRole");
    if (userRole) {
      navigate(getDashboardPath(userRole));
    }

    // Ambil Pengaturan (Logo dan Nama Platform) dari Backend secara real-time
    const fetchPlatformSettings = async () => {
      try {
        const res = await apiFetch("/api/settings");
        const json = await res.json();

        if (json.success && json.data) {
          setPlatformData({
            name: json.data.platformName || "LearnHub",
            // Jika dari backend kosong, tetap gunakan defaultLogo ImgBB
            logoUrl:
              json.data.logoUrl && json.data.logoUrl.trim() !== ""
                ? json.data.logoUrl
                : defaultLogo,
            tagline: json.data.tagline || "Mulai Perjalanan Belajar Anda",
          });
        }
      } catch (err) {
        console.error("Gagal menarik data pengaturan:", err);
      }
    };

    fetchPlatformSettings();
  }, [navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Password dan Konfirmasi Password tidak cocok!");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await apiFetch(`/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Bypass-Tunnel-Reminder": "true",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Pendaftaran gagal");
        setIsLoading(false);
        return;
      }

      alert("Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.");
      navigate("/login");
    } catch (err) {
      console.error("Error detail:", err);
      setError("Gagal menghubungi server");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo Platform Dinamis (Hanya Logo Saja) */}
        <div className="text-center mb-6">
          <div className="flex justify-center">
            {platformData.logoUrl ? (
              <img
                src={platformData.logoUrl}
                alt="Logo Platform"
                className="h-70 w-auto max-w-[300px] object-contain drop-shadow-sm"
              />
            ) : (
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center shadow-sm"
                style={{ backgroundColor: "var(--primary)" }}
              >
                <span className="font-bold text-2xl text-white">
                  {platformData.name.charAt(0)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Register Form */}
        <form
          onSubmit={handleRegister}
          className="bg-card p-8 rounded-xl border border-border space-y-5 shadow-sm"
        >
          <div>
            <h3
              className="mb-1 text-xl font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Daftar Akun Baru
            </h3>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Silakan lengkapi data diri Anda di bawah ini.
            </p>
          </div>

          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Nama Lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Lengkap Anda"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
              required
            />
          </div>

          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="peserta@example.com"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
              required
            />
          </div>

          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
              required
              minLength={6}
            />
          </div>

          <div>
            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Konfirmasi Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 text-sm"
              style={
                {
                  backgroundColor: "var(--input-background)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--ring)",
                } as React.CSSProperties
              }
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-md mt-2 disabled:opacity-50 disabled:hover:translate-y-0"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            <UserPlus className="w-5 h-5" />
            {isLoading ? "Mendaftar..." : "Daftar Sekarang"}
          </button>

          <div className="text-center pt-4 border-t border-border mt-4">
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Sudah punya akun?{" "}
              <Link
                to="/login"
                className="font-bold hover:underline"
                style={{ color: "var(--primary)" }}
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
