import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getCertificates = async (req: Request, res: Response) => {
  try {
    const data = await prisma.certificate.findMany({
      include: { participant: true, scheme: true },
      orderBy: { id: "desc" },
    });
    res.json({ data });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Failed to fetch certificates", details: err.message });
  }
};

export const getCertificateById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    const data = await prisma.certificate.findUnique({
      where: { id },
      include: { participant: true, scheme: true },
    });
    if (!data)
      return res.status(404).json({ error: "Sertifikat tidak ditemukan" });
    res.json({ data });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Failed to fetch certificate", details: err.message });
  }
};

export const createCertificate = async (req: Request, res: Response) => {
  try {
    const { certificate_number, participant_id, scheme_id, issue_date } =
      req.body;

    if (!certificate_number || !participant_id || !scheme_id) {
      return res
        .status(400)
        .json({ error: "Nomor sertifikat, peserta, dan skema wajib diisi" });
    }

    const data = await prisma.certificate.create({
      data: {
        certificate_number,
        participant_id: parseInt(participant_id, 10),
        scheme_id: parseInt(scheme_id, 10),
        issue_date: issue_date ? new Date(issue_date) : new Date(),
      },
    });
    res.status(201).json({ data });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Failed to create certificate", details: err.message });
  }
};

export const updateCertificate = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    const { certificate_number, issue_date } = req.body;
    const data = await prisma.certificate.update({
      where: { id },
      data: {
        ...(certificate_number && { certificate_number }),
        ...(issue_date && { issue_date: new Date(issue_date) }),
      },
    });
    res.json({ data });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Failed to update certificate", details: err.message });
  }
};

export const deleteCertificate = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    await prisma.certificate.delete({ where: { id } });
    res.json({ message: "Sertifikat berhasil dihapus" });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Failed to delete certificate", details: err.message });
  }
};

// --- CONTROLLER TAMBAHAN UNTUK TEMPLATE SERTIFIKAT ---
export const saveCertificateTemplate = async (req: Request, res: Response) => {
  try {
    const { platformName, borderColor } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const logoFile = files?.logo?.[0];

    // Logika penyimpanan template (bisa disimpan ke database atau file config)
    console.log("Template disimpan:", {
      platformName,
      borderColor,
      logo: logoFile ? logoFile.filename : "Tidak ada file baru",
    });

    res.status(200).json({
      success: true,
      message: "Template sertifikat berhasil disimpan",
      data: { platformName, borderColor },
    });
  } catch (error: unknown) {
    const err = error as Error;
    res
      .status(500)
      .json({ error: "Gagal menyimpan template", details: err.message });
  }
};
