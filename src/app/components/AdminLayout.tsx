import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  FolderTree,
  FileText,
  Video,
  ClipboardList,
  Award,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { clearSession, getInitials } from "../../utils/auth";
import { apiFetch } from "../../utils/api";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    typeof window !== "undefined" ? window.innerWidth < 1024 : false,
  );

  // Default logo ImgBB sebagai cadangan utama
  const defaultLogo = "https://i.ibb.co.com/vMpqxF7/LEARNHUB.png";

  // State untuk menyimpan logo dan nama platform dari server
  const [platformData, setPlatformData] = useState({
    name: "LearnHub",
    logoUrl: defaultLogo,
  });

  useEffect(() => {
    // Ambil Pengaturan (Logo dan Nama Platform) dari Backend secara real-time
    const fetchPlatformSettings = async () => {
      try {
        const res = await apiFetch("/api/settings");
        const json = await res.json();

        if (json.success && json.data) {
          setPlatformData({
            name: json.data.platformName || "LearnHub",
            logoUrl:
              json.data.logoUrl && json.data.logoUrl.trim() !== ""
                ? json.data.logoUrl
                : defaultLogo,
          });
        }
      } catch (err) {
        console.error("Gagal menarik data pengaturan sidebar:", err);
      }
    };

    fetchPlatformSettings();
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  const closeMobileSidebar = () => {
    if (window.innerWidth < 1024) setSidebarCollapsed(true);
  };

  const userRole = localStorage.getItem("userRole") || "admin";
  const isMentor = userRole === "mentor";

  const allMenuItems = [
    { path: "/admin", icon: LayoutDashboard, label: "Dashboard", exact: true },
    { path: "/admin/participants", icon: Users, label: "Peserta" },
    { path: "/admin/schemes", icon: BookOpen, label: "Skema" },
    { path: "/admin/training", icon: GraduationCap, label: "Pelatihan" },
    { path: "/admin/learning-path", icon: FolderTree, label: "Learning Path" },
    { path: "/admin/modules", icon: FileText, label: "Modul" },
    { path: "/admin/materials", icon: Video, label: "Materi" },
    { path: "/admin/quiz", icon: ClipboardList, label: "Quiz" },
    { path: "/admin/certificates", icon: Award, label: "Sertifikat" },
    { path: "/admin/settings", icon: Settings, label: "Settings" },
  ];

  const menuItems = isMentor
    ? allMenuItems.filter((item) =>
        ["Dashboard", "Peserta", "Modul", "Materi", "Quiz"].includes(
          item.label,
        ),
      )
    : allMenuItems;

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-dvh min-h-dvh bg-surface">
      {/* Mobile Overlay */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-card border-r border-border flex flex-col transition-all duration-300 transform ${sidebarCollapsed ? "-translate-x-full lg:translate-x-0 lg:w-20" : "translate-x-0 w-64"}`}
      >
        {/* Logo & Toggle (Tinggi diperbesar menjadi h-36 agar logo sangat besar muat) */}
        <div className="h-36 flex items-center justify-between px-4 border-b border-border">
          {!sidebarCollapsed ? (
            <div className="flex items-center justify-center w-full overflow-hidden py-2">
              {platformData.logoUrl ? (
                <img
                  src={platformData.logoUrl}
                  alt="Logo Platform"
                  className="h-32 w-full max-w-[220px] object-contain"
                />
              ) : (
                <h1
                  className="font-bold truncate text-lg"
                  style={{ color: "var(--primary)" }}
                >
                  {isMentor ? "Mentor Panel" : "Admin Panel"}
                </h1>
              )}
            </div>
          ) : (
            // Tampilan saat sidebar dikecilkan (collapsed)
            <div
              className="mx-auto font-bold text-lg truncate"
              style={{ color: "var(--primary)" }}
            >
              {platformData.logoUrl ? (
                <img
                  src={platformData.logoUrl}
                  alt="Logo"
                  className="h-16 w-auto object-contain mx-auto"
                />
              ) : (
                platformData.name.charAt(0)
              )}
            </div>
          )}

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-muted transition-colors hidden lg:block absolute right-2 top-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {sidebarCollapsed ? (
              <Menu className="w-5 h-5" />
            ) : (
              <X className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileSidebar}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  active
                    ? "text-primary-foreground"
                    : "text-text-secondary hover:bg-muted"
                }`}
                style={
                  active ? { backgroundColor: "var(--primary)" } : undefined
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-border space-y-2">
            <div className="flex items-center gap-3 px-4 py-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "var(--primary-light)" }}
              >
                <span
                  className="font-semibold"
                  style={{ color: "var(--primary)" }}
                >
                  {getInitials(localStorage.getItem("userName"), "AD")}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="font-medium truncate"
                  style={{ color: "var(--text-primary)" }}
                >
                  {localStorage.getItem("userName") || "Admin User"}
                </p>
                <p
                  className="text-sm truncate"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {isMentor ? "Mentor" : "Administrator"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-error-light transition-colors"
              style={{ color: "var(--error)" }}
            >
              <LogOut className="w-4 h-4" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 shrink-0 bg-card border-b border-border flex items-center px-4 md:px-8">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Buka menu navigasi"
            className="p-2 mr-4 rounded-lg hover:bg-muted transition-colors lg:hidden"
            style={{ color: "var(--text-secondary)" }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2
              className="font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {menuItems.find((item) => isActive(item.path, item.exact))
                ?.label || (isMentor ? "Mentor Panel" : "Admin Panel")}
            </h2>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
