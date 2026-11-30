import { Router } from 'express';
import { getQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion } from '../controllers/questions.controller';

const router = Router();

router.get('/', getQuestions as any);
router.get('/:id', getQuestionById as any);
router.post('/', createQuestion as any);
router.put('/:id', updateQuestion as any);
router.delete('/:id', deleteQuestion as any);

export default router;
