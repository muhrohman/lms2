import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getQuestions = async (req: Request, res: Response) => {
  try {
    const { moduleId } = req.query;
    let whereClause = {};
    if (moduleId) {
      whereClause = {
        quiz: {
          material: {
            module_id: moduleId as string,
          },
        },
      };
    }
    const data = await prisma.question.findMany({ where: whereClause });
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch", details: error.message });
  }
};

export const getQuestionById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    const data = await prisma.question.findUnique({ where: { id } });
    if (!data) return res.status(404).json({ error: "Not found" });
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch", details: error.message });
  }
};

export const createQuestion = async (req: Request, res: Response) => {
  try {
    const { materialId, question, options, correctAnswer } = req.body;

    const parsedMaterialId = parseInt(String(materialId), 10);
    let quiz = await prisma.quiz.findFirst({
      where: { material_id: parsedMaterialId },
    });

    if (!quiz) {
      quiz = await prisma.quiz.create({
        data: {
          title: "Quiz",
          material_id: parsedMaterialId,
        },
      });
    }

    const data = await prisma.question.create({
      data: {
        quiz_id: quiz.id,
        question,
        options,
        correct_answer_index: parseInt(String(correctAnswer), 10),
      },
    });

    // Otomatis update has_quiz pada modul terkait menjadi true
    const material = await prisma.material.findUnique({
      where: { id: parsedMaterialId },
    });
    if (material && material.module_id) {
      await prisma.module.update({
        where: { id: material.module_id },
        data: { has_quiz: true },
      });
    }

    res.status(201).json({ data });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to create", details: error.message });
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    const { question, options, correctAnswer } = req.body;
    const data = await prisma.question.update({
      where: { id },
      data: {
        question,
        options,
        correct_answer_index: parseInt(String(correctAnswer), 10),
      },
    });
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to update", details: error.message });
  }
};

export const deleteQuestion = async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);

    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        quiz: {
          include: {
            material: true,
          },
        },
      },
    });

    await prisma.question.delete({ where: { id } });

    // Periksa apakah modul masih memiliki soal kuis lainnya
    if (question?.quiz?.material?.module_id) {
      const moduleId = question.quiz.material.module_id;
      const remainingCount = await prisma.question.count({
        where: {
          quiz: {
            material: {
              module_id: moduleId,
            },
          },
        },
      });

      await prisma.module.update({
        where: { id: moduleId },
        data: { has_quiz: remainingCount > 0 },
      });
    }

    res.json({ message: "Deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to delete", details: error.message });
  }
};
