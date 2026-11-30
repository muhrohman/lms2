import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getModules = async (req: Request, res: Response) => {
  try {
    const data = await prisma.module.findMany({
      include: {
        materials: {
          include: {
            quizzes: {
              include: {
                questions: true,
              },
            },
          },
        },
      },
      orderBy: { order_num: "asc" },
    });

    // Otomatis tentukan status has_quiz berdasarkan apakah ada materi yang memiliki kuis berisi pertanyaan
    const enriched = data.map((mod) => {
      const hasActualQuiz =
        mod.materials.some(
          (mat) =>
            mat.quizzes &&
            mat.quizzes.some((q) => q.questions && q.questions.length > 0),
        ) || Boolean(mod.has_quiz);

      return {
        ...mod,
        has_quiz: hasActualQuiz,
      };
    });

    res.json({ data: enriched });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: "Gagal mengambil modul", details: error.message });
  }
};

export const getModuleById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const data = await prisma.module.findUnique({
      where: { id },
      include: {
        materials: {
          include: {
            quizzes: {
              include: {
                questions: true,
              },
            },
          },
        },
      },
    });
    if (!data) return res.status(404).json({ error: "Modul tidak ditemukan" });

    const hasActualQuiz =
      data.materials.some(
        (mat) =>
          mat.quizzes &&
          mat.quizzes.some((q) => q.questions && q.questions.length > 0),
      ) || Boolean(data.has_quiz);

    res.json({ data: { ...data, has_quiz: hasActualQuiz } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: "Gagal mengambil detail modul", details: error.message });
  }
};

export const createModule = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      duration,
      status,
      has_quiz,
      order_num,
      section_topic_key,
    } = req.body;

    const newModule = await prisma.module.create({
      data: {
        id: "mod-" + Date.now(),
        title,
        description: description || "",
        duration: duration ? parseInt(duration, 10) : 0,
        status: status || "draft",
        has_quiz: has_quiz !== undefined ? has_quiz : false,
        order_num: order_num ? parseInt(order_num, 10) : 1,
        section_topic_key,
      },
    });
    res.status(201).json({ data: newModule });
  } catch (error: any) {
    console.error("Create Module Error:", error);
    res
      .status(500)
      .json({ error: "Gagal membuat modul", details: error.message });
  }
};

export const updateModule = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const {
      title,
      description,
      duration,
      status,
      has_quiz,
      order_num,
      section_topic_key,
    } = req.body;

    const updatedModule = await prisma.module.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(duration !== undefined && { duration: parseInt(duration, 10) }),
        ...(status && { status }),
        ...(has_quiz !== undefined && { has_quiz }),
        ...(order_num !== undefined && { order_num: parseInt(order_num, 10) }),
        ...(section_topic_key && { section_topic_key }),
      },
    });
    res.json({ data: updatedModule });
  } catch (error: any) {
    console.error("Update Module Error:", error);
    res
      .status(500)
      .json({ error: "Gagal memperbarui modul", details: error.message });
  }
};

export const deleteModule = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.module.delete({ where: { id } });
    res.json({ message: "Modul berhasil dihapus" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: "Gagal menghapus modul", details: error.message });
  }
};
