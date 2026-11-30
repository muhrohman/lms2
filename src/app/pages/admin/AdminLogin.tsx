import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Shield } from "lucide-react";
import { apiFetch } from "../../../utils/api";
import { getDashboardPath, saveSession } from "../../../utils/auth";

export function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Default logo ImgBB sebagai cadangan utama jika backend belum mengirimkan data
  const defaultLogo = "https://i.ibb.co.com/vMpqxF7/LEARNHUB.png";

  // State untuk menyimpan logo dan nama platform dari server
  const [platformData, setPlatformData] = useState({
    name: "LearnHub",
    logoUrl: defaultLogo,
  });

  useEffect(() => {
    // Check if already logged in
    const userRole = localStorage.getItem("userRole");
    if (userRole) {
      navigate(["admin", "mentor"].includes(userRole) ? "/admin" : "/");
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
          });
        }
      } catch (err) {
        console.error("Gagal menarik data pengaturan:", err);
      }
    };

    fetchPlatformSettings();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await apiFetch("/api/auth/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Header tambahan untuk bypass halaman peringatan dari DevTunnels
          "Bypass-Tunnel-Reminder": "true",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login gagal");
        return;
      }

      saveSession(data.token, data.user);
      navigate(getDashboardPath(data.user.role));
    } catch (err) {
      setError("Gagal menghubungi server");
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

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="bg-card p-8 rounded-xl border border-border space-y-6 shadow-sm"
        >
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <div>
            <h3
              className="mb-1 text-xl font-bold text-center"
              style={{ color: "var(--text-primary)" }}
            >
              Admin & Mentor Panel
            </h3>
            <p
              className="text-sm text-center mb-6"
              style={{ color: "var(--text-secondary)" }}
            >
              Silakan masuk ke akun pengelola Anda.
            </p>

            <label
              className="block text-sm mb-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Email Admin / Mentor
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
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
              className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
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

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-md"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            <Shield className="w-5 h-5" />
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
