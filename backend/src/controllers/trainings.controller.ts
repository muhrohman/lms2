import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getTrainings = async (req: Request, res: Response) => {
  try {
    const trainings = await prisma.training.findMany({
      orderBy: { id: "desc" },
    });
    res.json({ data: trainings });
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data pelatihan" });
  }
};

export const getTrainingById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    const training = await prisma.training.findUnique({ where: { id } });
    if (!training)
      return res.status(404).json({ error: "Pelatihan tidak ditemukan" });

    res.json({ data: training });
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil detail pelatihan" });
  }
};

export const createTraining = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      scheme,
      instructor,
      training_date,
      training_time,
      location,
      participants_limit,
      status,
      objectives,
      rules,
      certificateRequirements,
    } = req.body;

    const newTraining = await prisma.training.create({
      data: {
        title,
        description: description || null,
        scheme: scheme || null,
        objectives: Array.isArray(objectives) ? objectives : [],
        rules: Array.isArray(rules) ? rules : [],
        certificate_requirements: Array.isArray(certificateRequirements)
          ? certificateRequirements
          : [],
        instructor: instructor || "Admin",
        training_date: training_date ? new Date(training_date) : new Date(),
        training_time: training_time || "09:00",
        location: location || "Online",
        participants_limit: participants_limit
          ? Number(participants_limit)
          : 30,
        status: status || "scheduled",
      },
    });

    res.status(201).json({ data: newTraining });
  } catch (error) {
    console.error("Create Training Error:", error);
    res.status(500).json({ error: "Gagal membuat pelatihan baru" });
  }
};

export const updateTraining = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    const {
      title,
      description,
      scheme,
      instructor,
      training_date,
      training_time,
      location,
      participants_limit,
      status,
      objectives,
      rules,
      certificateRequirements,
    } = req.body;

    const updatedTraining = await prisma.training.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(scheme !== undefined && { scheme }),
        ...(objectives !== undefined && {
          objectives: Array.isArray(objectives) ? objectives : [],
        }),
        ...(rules !== undefined && {
          rules: Array.isArray(rules) ? rules : [],
        }),
        ...(certificateRequirements !== undefined && {
          certificate_requirements: Array.isArray(certificateRequirements)
            ? certificateRequirements
            : [],
        }),
        ...(instructor && { instructor }),
        ...(training_date && { training_date: new Date(training_date) }),
        ...(training_time && { training_time }),
        ...(location && { location }),
        ...(participants_limit !== undefined && {
          participants_limit: Number(participants_limit),
        }),
        ...(status && { status }),
      },
    });

    res.json({ data: updatedTraining });
  } catch (error) {
    console.error("Update Training Error:", error);
    res.status(500).json({ error: "Gagal memperbarui pelatihan" });
  }
};

export const deleteTraining = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    await prisma.training.delete({ where: { id } });
    res.json({ message: "Pelatihan berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal menghapus pelatihan" });
  }
};
