import { Router } from 'express';
import { getSections, getSectionById, createSection, updateSection, deleteSection } from '../controllers/sections.controller';

const router = Router();

router.get('/', getSections as any);
router.get('/:id', getSectionById as any);
router.post('/', createSection as any);
router.put('/:id', updateSection as any);
router.delete('/:id', deleteSection as any);

export default router;
