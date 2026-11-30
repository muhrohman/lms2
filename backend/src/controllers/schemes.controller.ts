import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

interface SchemeSection {
  id: string | number;
  [key: string]: any;
}

const attachModulesToSchemes = async (schemes: any[]) => {
  const sectionIds = schemes.flatMap((s) =>
    (s.sections || []).map((sec: SchemeSection) => String(sec.id)),
  );
  if (sectionIds.length === 0) return schemes;

  const modules = await prisma.module.findMany({
    where: { section_topic_key: { in: sectionIds } },
    include: {
      materials: { include: { quizzes: { include: { questions: true } } } },
    },
  });

  return schemes.map((s) => ({
    ...s,
    sections: (s.sections || []).map((sec: SchemeSection) => ({
      ...sec,
      modules: modules.filter((m) => m.section_topic_key === String(sec.id)),
    })),
  }));
};

export const getSchemes = async (req: Request, res: Response) => {
  try {
    const data = await prisma.scheme.findMany({
      include: { sections: true },
      orderBy: { created_at: "desc" }, // Opsional: Urutkan dari yang terbaru
    });
    const enrichedData = await attachModulesToSchemes(data);
    res.json({ data: enrichedData });
  } catch (error: any) {
    console.error("GET Schemes Error:", error);
    res.status(500).json({ error: "Gagal mengambil data skema" });
  }
};

export const getSchemeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const scheme = await prisma.scheme.findUnique({
      where: { id },
      include: { sections: true },
    });

    if (!scheme)
      return res.status(404).json({ error: "Skema tidak ditemukan" });

    const [enrichedScheme] = await attachModulesToSchemes([scheme]);
    res.json({ data: enrichedScheme });
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil detail skema" });
  }
};

export const createScheme = async (req: Request, res: Response) => {
  try {
    // CLEAN CODE: Destrukturisasi untuk memastikan HANYA data ini yang masuk ke DB
    const {
      name,
      thumbnail,
      description,
      competencies,
      duration,
      level,
      status,
      available,
    } = req.body;

    const newScheme = await prisma.scheme.create({
      data: {
        id: `scheme-${Date.now()}`,
        name,
        thumbnail,
        description,
        competencies: Array.isArray(competencies) ? competencies : [],
        duration: duration ? Number(duration) : 0,
        level: level || "pemula",
        participants_count: 0,
        status: status || "active",
        available: available !== undefined ? available : true,
      },
    });
    res.status(201).json({ data: newScheme });
  } catch (error) {
    console.error("Create Scheme Error:", error);
    res.status(500).json({ error: "Gagal membuat skema baru" });
  }
};

export const updateScheme = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // CLEAN CODE: Mencegah Mass Assignment vulnerability
    const {
      name,
      thumbnail,
      description,
      competencies,
      duration,
      level,
      status,
      available,
    } = req.body;

    const updatedScheme = await prisma.scheme.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(thumbnail !== undefined && { thumbnail }),
        ...(description !== undefined && { description }),
        ...(competencies && { competencies }),
        ...(duration !== undefined && { duration: Number(duration) }),
        ...(level && { level }),
        ...(status && { status }),
        ...(available !== undefined && { available }),
      },
    });
    res.json({ data: updatedScheme });
  } catch (error) {
    console.error("Update Scheme Error:", error);
    res.status(500).json({ error: "Gagal memperbarui skema" });
  }
};

export const deleteScheme = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.scheme.delete({ where: { id } });
    res.json({ message: "Skema berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal menghapus skema" });
  }
};
