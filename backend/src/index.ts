import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";

import schemeRoutes from "./routes/schemes.routes";
import authRoutes from "./routes/auth.routes";
import trainingsRoutes from "./routes/trainings.routes";
import materialsRoutes from "./routes/materials.routes";
import quizzesRoutes from "./routes/quizzes.routes";
import sectionRoutes from "./routes/sections.routes";
import moduleRoutes from "./routes/modules.routes";
import participantRoutes from "./routes/participants.routes";
import certificateRoutes from "./routes/certificates.routes";
import questionRoutes from "./routes/questions.routes";
import dashboardRoutes from "./routes/dashboard.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// PENTING: Percayai Proxy seperti DevTunnels & Ngrok agar bisa membaca URL aslinya
app.set("trust proxy", true);

app.use(cors());
app.use(express.json());

// 1. BUAT FOLDER UPLOADS JIKA BELUM ADA
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 2. JADIKAN FOLDER UPLOADS SEBAGAI FOLDER PUBLIK
app.use("/uploads", express.static(uploadDir));

// 3. KONFIGURASI MULTER
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname),
    );
  },
});
const upload = multer({ storage });

// Routes API Lainnya
app.use("/api/schemes", schemeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/trainings", trainingsRoutes);
app.use("/api/materials", materialsRoutes);
app.use("/api/quizzes", quizzesRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/participants", participantRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// DATA PENGATURAN SEMENTARA
let currentSettings = {
  platformName: "LearnHub",
  tagline: "Platform E-Learning dan Sertifikasi Kompetensi",
  description:
    "LearnHub adalah platform e-learning modern yang menyediakan berbagai skema pelatihan dan sertifikasi kompetensi profesional.",
  primaryColor: "#0EA5A4",
  logoUrl: "", // Hanya menyimpan format: "/uploads/namafile.png"
  faviconUrl: "", // Hanya menyimpan format: "/uploads/namafile.png"
};

// FUNGSI PINTAR UNTUK MENDAPATKAN URL ASLI (Mendukung DevTunnels)
const getBaseUrl = (req: express.Request) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  let host = req.headers["x-forwarded-host"] || req.get("host");
  if (Array.isArray(host)) host = host[0]; // Jika array, ambil indeks pertama
  return `${protocol}://${host}`;
};

// GET SETTINGS
app.get("/api/settings", (req, res) => {
  try {
    const baseUrl = getBaseUrl(req);

    // Rakit URL secara dinamis sesuai pengakses
    const responseData = {
      ...currentSettings,
      logoUrl: currentSettings.logoUrl
        ? `${baseUrl}${currentSettings.logoUrl}`
        : "",
      faviconUrl: currentSettings.faviconUrl
        ? `${baseUrl}${currentSettings.faviconUrl}`
        : "",
    };

    return res.status(200).json({ success: true, data: responseData });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// POST SETTINGS
app.post(
  "/api/settings",
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "favicon", maxCount: 1 },
  ]),
  (req, res) => {
    try {
      const { platformName, tagline, description, primaryColor } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      // Update Teks
      if (platformName) currentSettings.platformName = platformName;
      if (tagline) currentSettings.tagline = tagline;
      if (description) currentSettings.description = description;
      if (primaryColor) currentSettings.primaryColor = primaryColor;

      // HANYA SIMPAN PATH RELATIFNYA SAJA agar tidak error "file:///C:/..."
      if (files?.logo && files.logo[0]) {
        currentSettings.logoUrl = `/uploads/${files.logo[0].filename}`;
      }
      if (files?.favicon && files.favicon[0]) {
        currentSettings.faviconUrl = `/uploads/${files.favicon[0].filename}`;
      }

      const baseUrl = getBaseUrl(req);
      const responseData = {
        ...currentSettings,
        logoUrl: currentSettings.logoUrl
          ? `${baseUrl}${currentSettings.logoUrl}`
          : "",
        faviconUrl: currentSettings.faviconUrl
          ? `${baseUrl}${currentSettings.faviconUrl}`
          : "",
      };

      console.log("Pengaturan berhasil diupdate dengan URL Dinamis.");

      return res.status(200).json({
        success: true,
        message: "Pengaturan platform berhasil disimpan!",
        data: responseData,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  },
);

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Lavogan Backend is running!" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
