import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

// Utility function untuk validasi ID
const getId = (paramsId: string) => parseInt(paramsId, 10);

export const getParticipants = async (req: Request, res: Response) => {
  try {
    const data = await prisma.participant.findMany({
      include: {
        scheme: true,
        educations: true,
        trainings: true,
        certifications: true,
        experiences: true,
        skills: true,
        achievements: true,
        languages: true,
      },
    });
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch participants" });
  }
};

export const getParticipantById = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID format" });

    const data = await prisma.participant.findUnique({
      where: { id },
      include: {
        scheme: true,
        educations: true,
        trainings: true,
        certifications: true,
        experiences: true,
        skills: true,
        achievements: true,
        languages: true,
        certificates: true,
      },
    });

    if (!data) return res.status(404).json({ error: "Participant not found" });
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch participant details" });
  }
};

export const createParticipant = async (req: Request, res: Response) => {
  try {
    const data = await prisma.participant.create({ data: req.body });
    res.status(201).json({ data });
  } catch (error) {
    res.status(500).json({ error: "Failed to create participant" });
  }
};

export const updateParticipant = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID format" });

    const {
      name,
      phone,
      status,
      progress,
      avatar,
      join_date,
      gender,
      address,
      domicile,
      scheme_id,
      educations,
      trainings,
      certifications,
      experiences,
      skills,
      achievements,
      languages,
    } = req.body;

    // CLEAN CODE: Helper fungsi pembersih payload relasi
    const stripIds = (arr: any[]) =>
      arr
        ? arr.map(({ id, participant_id, created_at, ...rest }) => rest)
        : undefined;

    const existingParticipant = await prisma.participant.findUnique({
      where: { id }
    });

    const data = await prisma.participant.update({
      where: { id },
      data: {
        name,
        phone,
        status,
        progress,
        avatar,
        join_date,
        gender,
        address,
        domicile,
        scheme_id,
        ...(educations && {
          educations: { deleteMany: {}, create: stripIds(educations) },
        }),
        ...(trainings && {
          trainings: { deleteMany: {}, create: stripIds(trainings) },
        }),
        ...(certifications && {
          certifications: { deleteMany: {}, create: stripIds(certifications) },
        }),
        ...(experiences && {
          experiences: { deleteMany: {}, create: stripIds(experiences) },
        }),
        ...(skills && { skills: { deleteMany: {}, create: stripIds(skills) } }),
        ...(achievements && {
          achievements: { deleteMany: {}, create: stripIds(achievements) },
        }),
        ...(languages && {
          languages: { deleteMany: {}, create: stripIds(languages) },
        }),
      },
      include: { scheme: true }, // Sesuaikan kebutuhan
    });

    // Auto-generate or delete certificate
    if (data.progress === 100 && data.scheme_id) {
      const existingCert = await prisma.certificate.findFirst({
        where: { participant_id: id, scheme_id: data.scheme_id },
      });

      if (!existingCert) {
        await prisma.certificate.create({
          data: {
            participant_id: id,
            scheme_id: data.scheme_id,
            issue_date: new Date(),
            certificate_number: `CERT-${id}-${Date.now()}`,
            status: "issued",
          },
        });
      }
    } else if (
      (data.progress !== null && data.progress !== undefined && data.progress < 100) ||
      !data.scheme_id
    ) {
      // Delete certificate if progress is reset or falls below 100, or scheme is removed
      const targetSchemeId = data.scheme_id || (existingParticipant ? existingParticipant.scheme_id : null);
      if (targetSchemeId) {
        await prisma.certificate.deleteMany({
          where: {
            participant_id: id,
            scheme_id: targetSchemeId,
          },
        });
      }
    }

    res.json({ data });
  } catch (error) {
    console.error("UPDATE PARTICIPANT ERROR:", error);
    res.status(500).json({ error: "Failed to update participant" });
  }
};

export const deleteParticipant = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID format" });

    await prisma.participant.delete({ where: { id } });
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete participant" });
  }
};
