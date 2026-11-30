import { useState, useEffect } from "react";
import {
  Users,
  BookOpen,
  FolderTree,
  FileText,
  Award,
  TrendingUp,
  Activity,
} from "lucide-react";
import { apiFetch } from "../../../utils/api";

// CLEAN CODE: Buat Interface TypeScript agar tidak ada lagi tipe data 'any'
interface Scheme {
  name: string;
}

interface Participant {
  name: string;
  scheme?: Scheme;
  progress?: number;
}

interface Certificate {
  participant?: Participant;
  scheme?: Scheme;
  issue_date?: string;
  created_at?: string;
  certificate_number?: string;
}

interface ProgressOverview {
  name: string;
  participants: number;
  avgProgress: number;
  completed: number;
}

interface DashboardData {
  stats: {
    totalParticipants: number;
    totalSchemes: number;
    totalPaths: number;
    totalModules: number;
    totalCertificates: number;
    passRate: string;
  };
  recentParticipants: Participant[];
  recentCertificates: Certificate[];
  progressOverview: ProgressOverview[];
}

export function AdminDashboard() {
  // Masukkan interface ke state
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    stats: {
      totalParticipants: 0,
      totalSchemes: 0,
      totalPaths: 0,
      totalModules: 0,
      totalCertificates: 0,
      passRate: "0%",
    },
    recentParticipants: [],
    recentCertificates: [],
    progressOverview: [],
  });

  // State baru untuk Loading & Error
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await apiFetch("/api/dashboard/admin-stats");
        if (!res.ok) throw new Error("Gagal menarik data dashboard");

        const json = await res.json();
        const bdata = json.data || {};

        setDashboardData({
          stats: {
            totalParticipants: bdata.participants || 0,
            totalSchemes: bdata.schemes || 0,
            totalPaths: bdata.sections || 0,
            totalModules: bdata.modules || 0,
            totalCertificates: bdata.certificates || 0,
            passRate: bdata.passRate || "0%",
          },
          recentParticipants: bdata.recentParticipants || [],
          recentCertificates: bdata.recentCertificates || [],
          progressOverview: bdata.progressOverview || [],
        });
      } catch (err: any) {
        console.error("Error fetching dashboard data:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Helper function untuk mengambil inisial nama dengan rapi
  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const stats = [
    {
      icon: Users,
      label: "Total Peserta",
      value: dashboardData.stats.totalParticipants,
      change: "+12%",
      bgColor: "var(--primary-light)",
      iconColor: "var(--primary)",
    },
    {
      icon: BookOpen,
      label: "Total Skema",
      value: dashboardData.stats.totalSchemes,
      change: "+2",
      bgColor: "var(--success-light)",
      iconColor: "var(--success)",
    },
    {
      icon: FolderTree,
      label: "Learning Paths",
      value: dashboardData.stats.totalPaths,
      change: "+4",
      bgColor: "var(--warning-light)",
      iconColor: "var(--warning)",
    },
    {
      icon: FileText,
      label: "Total Modul",
      value: dashboardData.stats.totalModules,
      change: "+18",
      bgColor: "var(--info-light)",
      iconColor: "var(--info)",
    },
    {
      icon: Award,
      label: "Sertifikat Diterbitkan",
      value: dashboardData.stats.totalCertificates,
      change: "+23%",
      bgColor: "#DBEAFE",
      iconColor: "#3B82F6",
    },
    {
      icon: Activity,
      label: "Tingkat Kelulusan",
      value: dashboardData.stats.passRate,
      change: "+5%",
      bgColor: "var(--success-light)",
      iconColor: "var(--success)",
    },
  ];

  if (isLoading)
    return (
      <div className="page-content flex justify-center py-20 text-gray-500">
        Memuat data dashboard...
      </div>
    );
  if (error)
    return (
      <div className="page-content flex justify-center py-20 text-red-500">
        Error: {error}
      </div>
    );

  return (
    <div className="page-content space-y-6 lg:space-y-8">
      {/* Welcome */}
      <div>
        <h1
          className="mb-2 text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Dashboard Overview
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Monitor platform performance and activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-card p-6 rounded-xl border border-border"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: stat.bgColor }}
                >
                  <Icon className="w-6 h-6" style={{ color: stat.iconColor }} />
                </div>
                <div
                  className="flex items-center gap-1 text-sm font-medium"
                  style={{ color: "var(--success)" }}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>{stat.change}</span>
                </div>
              </div>
              <p
                className="text-sm mb-1"
                style={{ color: "var(--text-secondary)" }}
              >
                {stat.label}
              </p>
              <p
                className="font-bold"
                style={{ fontSize: "1.75rem", color: "var(--text-primary)" }}
              >
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Participants */}
        <div className="bg-card p-6 rounded-xl border border-border">
          <h3
            className="mb-4 font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Aktivitas Peserta Terbaru
          </h3>
          <div className="space-y-3">
            {dashboardData.recentParticipants.map((participant, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 rounded-xl border border-border"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "var(--primary-light)" }}
                >
                  <span
                    className="font-semibold text-sm"
                    style={{ color: "var(--primary)" }}
                  >
                    {getInitials(participant.name)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="font-medium truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {participant.name}
                  </p>
                  <p
                    className="text-sm truncate"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {participant.scheme?.name || "-"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className="text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {participant.progress || 0}%
                  </p>
                  <div className="w-16 h-1.5 bg-muted rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${participant.progress || 0}%`,
                        backgroundColor: "var(--primary)",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Certificates */}
        <div className="bg-card p-6 rounded-xl border border-border">
          <h3
            className="mb-4 font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Sertifikat Terbaru
          </h3>
          <div className="space-y-3">
            {dashboardData.recentCertificates.map((cert, index) => (
              <div key={index} className="p-4 rounded-xl border border-border">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0 pr-2">
                    <p
                      className="font-medium mb-1 truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {cert.participant?.name || "Unknown"}
                    </p>
                    <p
                      className="text-sm truncate"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {cert.scheme?.name || "-"}
                    </p>
                  </div>
                  <span
                    className="px-2 py-1 rounded-lg text-xs font-medium shrink-0"
                    style={{
                      backgroundColor: "var(--success-light)",
                      color: "var(--success)",
                    }}
                  >
                    Issued
                  </span>
                </div>
                <div
                  className="flex items-center justify-between text-sm"
                  style={{ color: "var(--text-tertiary)" }}
                >
                  <span>
                    {new Date(
                      cert.issue_date || cert.created_at || "",
                    ).toLocaleDateString("id-ID")}
                  </span>
                  <span>{cert.certificate_number || "-"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3
          className="mb-4 font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          Progress Keseluruhan per Skema
        </h3>
        <div className="space-y-4">
          {dashboardData.progressOverview.map((scheme, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <p
                    className="font-medium truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {scheme.name}
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {scheme.participants} peserta • {scheme.completed} selesai
                  </p>
                </div>
                <span
                  className="font-semibold shrink-0"
                  style={{ color: "var(--primary)" }}
                >
                  {scheme.avgProgress}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${scheme.avgProgress}%`,
                    backgroundColor: "var(--primary)",
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
