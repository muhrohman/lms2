import { useState, useEffect, useMemo } from "react";
import { Search, Filter, Eye, RotateCcw, Trash2 } from "lucide-react";
import { apiFetch } from "../../../utils/api";

// CLEAN CODE: Buat Interface
interface Participant {
  id: number;
  name: string;
  email: string;
  phone?: string;
  gender?: string;
  address?: string;
  status: string;
  progress: number;
  modules: number;
  quizzes: number;
  join_date?: string;
  scheme: string;
  scheme_id?: string | number;
}

interface Scheme {
  id: string | number;
  name: string;
}

export function Participants() {
  const [selectedTab, setSelectedTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState(""); // State baru untuk Search
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [viewParticipant, setViewParticipant] = useState<Participant | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    scheme: "",
    password: "",
  });

  const fetchSchemes = async () => {
    try {
      const res = await apiFetch("/api/schemes");
      const data = await res.json();
      setSchemes(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error("Error fetching schemes:", error);
    }
  };

  const fetchParticipants = async () => {
    try {
      const res = await apiFetch("/api/participants");
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : data.data || [];

      const list = rawList.map((p: any) => ({
        ...p,
        scheme: p.scheme?.name || p.scheme_id || "Unknown",
        modules: p.modules || 0,
        quizzes: p.quizzes || 0,
      }));

      setParticipants(list);
    } catch (error) {
      console.error("Error fetching participants:", error);
    }
  };

  useEffect(() => {
    fetchParticipants();
    fetchSchemes();
  }, []);

  // CLEAN CODE: Gunakan useMemo untuk memfilter data sekaligus search otomatis
  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      const matchTab = selectedTab === "all" || p.status === selectedTab;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTab && matchSearch;
    });
  }, [participants, selectedTab, searchQuery]);

  // CLEAN CODE: Hitung jumlah tab secara dinamis
  const tabCounts = useMemo(() => {
    return {
      all: participants.length,
      active: participants.filter((p) => p.status === "active").length,
      completed: participants.filter((p) => p.status === "completed").length,
    };
  }, [participants]);

  const handleReset = async (id: number) => {
    if (
      confirm("Apakah Anda yakin ingin mereset skema dan progress peserta ini?")
    ) {
      try {
        const res = await apiFetch(`/api/participants/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scheme_id: null, progress: 0 }),
        });
        if (res.ok) fetchParticipants();
        else alert("Gagal mereset peserta");
      } catch (error) {
        console.error("Error resetting participant:", error);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this participant?")) {
      try {
        await apiFetch(`/api/participants/${id}`, { method: "DELETE" });
        fetchParticipants();
      } catch (error) {
        console.error("Error deleting participant:", error);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        scheme_id: formData.scheme || "full-stack",
        password: formData.password || "password123",
        status: "active",
        progress: 0,
        join_date: new Date().toISOString(),
      };

      const res = await apiFetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ name: "", email: "", scheme: "", password: "" });
        fetchParticipants();
      } else {
        alert("Gagal menambah peserta");
      }
    } catch (error) {
      console.error("Error creating participant:", error);
    }
  };

  return (
    <div className="page-content space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="mb-2 text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Management Peserta
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Kelola data dan progress peserta
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {[
          { id: "all", label: "Semua Peserta", count: tabCounts.all },
          { id: "active", label: "Aktif", count: tabCounts.active },
          { id: "completed", label: "Selesai", count: tabCounts.completed },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-3 font-medium transition-colors relative ${selectedTab === tab.id ? "" : "opacity-60"}`}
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

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari peserta berdasarkan nama atau email..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
            style={{
              backgroundColor: "var(--input-background)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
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
                {[
                  "Peserta",
                  "Skema",
                  "Progress",
                  "Modul",
                  "Quiz",
                  "Status",
                  "Aksi",
                ].map((th) => (
                  <th
                    key={th}
                    className="text-left p-4 font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-6 text-gray-500">
                    Tidak ada peserta ditemukan
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((participant) => (
                  <tr
                    key={participant.id}
                    className="border-b hover:bg-muted/50 transition-colors"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: "var(--primary-light)" }}
                        >
                          <span
                            className="font-semibold text-sm"
                            style={{ color: "var(--primary)" }}
                          >
                            {participant.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </span>
                        </div>
                        <div className="min-w-0">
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
                            {participant.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm">{participant.scheme}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${participant.progress}%`,
                              backgroundColor: "var(--primary)",
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">
                          {participant.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">{participant.modules}/12</td>
                    <td className="p-4 text-sm">{participant.quizzes}/12</td>
                    <td className="p-4">
                      <span
                        className="px-3 py-1 rounded-lg text-xs font-medium"
                        style={{
                          backgroundColor:
                            participant.status === "completed"
                              ? "var(--success-light)"
                              : "var(--primary-light)",
                          color:
                            participant.status === "completed"
                              ? "var(--success)"
                              : "var(--primary)",
                        }}
                      >
                        {participant.status === "completed"
                          ? "Selesai"
                          : "Aktif"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewParticipant(participant)}
                          className="p-2 rounded-lg hover:bg-muted text-gray-500"
                          title="Lihat"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReset(participant.id)}
                          className="p-2 rounded-lg hover:bg-muted text-gray-500"
                          title="Reset"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(participant.id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
