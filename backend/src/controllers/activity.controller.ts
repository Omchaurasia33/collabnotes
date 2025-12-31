import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const logActivity = async (userId: number, action: string, noteId?: number, details?: string) => {
    try {
        await prisma.activityLog.create({
            data: {
                userId,
                action,
                noteId,
                details
            }
        });
    } catch (error) {
        console.error('Error logging activity:', error);
    }
};

export const getNoteActivity = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user!.userId;

        const note = await prisma.note.findUnique({
            where: { id: Number(id) },
            include: { collaborators: true }
        });

        if (!note) return res.status(404).json({ error: 'Note not found' });

        const isOwner = note.ownerId === userId;
        const isCollaborator = note.collaborators.some(c => c.id === userId);

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const logs = await prisma.activityLog.findMany({
            where: { noteId: Number(id) },
            include: { user: { select: { username: true } } },
            orderBy: { createdAt: 'desc' },
            take: 50
        });

        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
