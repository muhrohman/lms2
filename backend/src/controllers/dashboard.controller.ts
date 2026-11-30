import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    // CLEAN CODE: Gunakan Promise.all agar semua query berjalan paralel (lebih cepat)
    const [
      participants,
      schemes,
      certificates,
      modules,
      sections,
      recentParticipants,
      recentCertificates,
      allSchemes,
      completedParticipantsCount, // Mengambil jumlah (count) saja, BUKAN mengambil seluruh row data
    ] = await Promise.all([
      prisma.participant.count(),
      prisma.scheme.count(),
      prisma.certificate.count(),
      prisma.module.count(),
      prisma.section.count(),
      prisma.participant.findMany({
        orderBy: { created_at: "desc" },
        take: 5,
        include: { scheme: true },
      }),
      prisma.certificate.findMany({
        orderBy: { created_at: "desc" },
        take: 5,
        include: { participant: true, scheme: true },
      }),
      prisma.scheme.findMany({
        include: { participants: true },
      }),
      prisma.participant.count({
        where: { progress: 100 },
      }),
    ]);

    // CLEAN CODE: Menghapus (p: any) menggunakan type inference otomatis dari Prisma
    const progressOverview = allSchemes.map((scheme) => {
      const schemeParticipants = scheme.participants || [];
      const participantsCount = schemeParticipants.length;
      const completedCount = schemeParticipants.filter(
        (p) => p.progress === 100,
      ).length;

      const avgProgress =
        participantsCount > 0
          ? Math.round(
              schemeParticipants.reduce(
                (sum, p) => sum + (p.progress || 0),
                0,
              ) / participantsCount,
            )
          : 0;

      return {
        name: scheme.name,
        participants: participantsCount,
        avgProgress: avgProgress,
        completed: completedCount,
      };
    });

    // Kalkulasi passRate lebih aman dan cepat (tanpa array findMany yang besar)
    const passRate =
      participants > 0
        ? Math.round((completedParticipantsCount / participants) * 100)
        : 0;

    res.json({
      data: {
        participants,
        schemes,
        certificates,
        modules,
        sections,
        recentParticipants,
        recentCertificates,
        progressOverview,
        passRate: `${passRate}%`,
      },
    });
  } catch (error: any) {
    console.error("Admin Stats Error:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch stats", details: error.message });
  }
};
