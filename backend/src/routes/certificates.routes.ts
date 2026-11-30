import { Router, RequestHandler } from "express";
import multer from "multer";
import path from "path";
import {
  getCertificates,
  getCertificateById,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  saveCertificateTemplate,
} from "../controllers/certificates.controller";

const router = Router();

// Konfigurasi Multer sederhana untuk upload logo template sertifikat
const upload = multer({ dest: path.join(process.cwd(), "uploads") });

router.get("/", getCertificates as RequestHandler);
router.get("/:id", getCertificateById as RequestHandler);
router.post("/", createCertificate as RequestHandler);

// Rute Template Sertifikat (Mendukung upload file logo)
router.post(
  "/template",
  upload.fields([{ name: "logo", maxCount: 1 }]),
  saveCertificateTemplate as RequestHandler,
);

router.put("/:id", updateCertificate as RequestHandler);
router.delete("/:id", deleteCertificate as RequestHandler);

export default router;
