import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const getSections = async (req: Request, res: Response) => {
  try {
    const data = await prisma.section.findMany();
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch', details: error.message });
  }
};

export const getSectionById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const data = await prisma.section.findUnique({ where: { id } });
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch', details: error.message });
  }
};

export const createSection = async (req: Request, res: Response) => {
  try {
    let payload = req.body;
    
    const data = await prisma.section.create({ data: payload });
    res.status(201).json({ data });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create', details: error.message });
  }
};

export const updateSection = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const data = await prisma.section.update({ where: { id }, data: req.body });
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update', details: error.message });
  }
};

export const deleteSection = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    await prisma.section.delete({ where: { id } });
    res.json({ message: 'Deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete', details: error.message });
  }
};
