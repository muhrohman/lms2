import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getQuizzes = async (req: Request, res: Response) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: { questions: true },
    });
    res.json({ data: quizzes });
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data quiz" });
  }
};

export const createQuiz = async (req: Request, res: Response) => {
  try {
    const { material_id, title } = req.body;
    const newQuiz = await prisma.quiz.create({
      data: {
        material_id: parseInt(material_id, 10),
        title,
      },
    });
    res.status(201).json({ data: newQuiz });
  } catch (error) {
    res.status(500).json({ error: "Gagal membuat quiz" });
  }
};

export const updateQuiz = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { title } = req.body;
    const updatedQuiz = await prisma.quiz.update({
      where: { id },
      data: { ...(title && { title }) },
    });
    res.json({ data: updatedQuiz });
  } catch (error) {
    res.status(500).json({ error: "Gagal memperbarui quiz" });
  }
};

export const deleteQuiz = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.quiz.delete({ where: { id } });
    res.json({ message: "Quiz berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal menghapus quiz" });
  }
};

// --- CONTROLLER TAMBAHAN UNTUK PERTANYAAN (QUESTIONS) ---
export const createQuestion = async (req: Request, res: Response) => {
  try {
    const { materialId, question, options, correctAnswer } = req.body;

    // Cari atau buat quiz secara otomatis berdasarkan materialId
    let quiz = await prisma.quiz.findFirst({
      where: { material_id: parseInt(materialId, 10) },
    });

    if (!quiz) {
      quiz = await prisma.quiz.create({
        data: {
          material_id: parseInt(materialId, 10),
          title: "Quiz Evaluasi Materi",
        },
      });
    }

    const newQuestion = await prisma.question.create({
      data: {
        quiz_id: quiz.id,
        question,
        options,
        correct_answer_index: correctAnswer,
      },
    });

    res.status(201).json({ data: newQuestion });
  } catch (error) {
    console.error("Create Question Error:", error);
    res.status(500).json({ error: "Gagal membuat soal" });
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { question, options, correctAnswer } = req.body;

    const updated = await prisma.question.update({
      where: { id },
      data: {
        ...(question && { question }),
        ...(options && { options }),
        ...(correctAnswer !== undefined && {
          correct_answer_index: correctAnswer,
        }),
      },
    });

    res.json({ data: updated });
  } catch (error) {
    console.error("Update Question Error:", error);
    res.status(500).json({ error: "Gagal memperbarui soal" });
  }
};

export const deleteQuestion = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.question.delete({ where: { id } });
    res.json({ message: "Soal berhasil dihapus" });
  } catch (error) {
    console.error("Delete Question Error:", error);
    res.status(500).json({ error: "Gagal menghapus soal" });
  }
};
