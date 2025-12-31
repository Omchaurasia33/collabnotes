import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import { logActivity } from './activity.controller';

const prisma = new PrismaClient();

const createNoteSchema = z.object({
    title: z.string().min(1),
    content: z.string(),
    isPublic: z.boolean().optional()
});

const updateNoteSchema = z.object({
    title: z.string().min(1).optional(),
    content: z.string().optional(),
    isPublic: z.boolean().optional()
});

export const createNote = async (req: AuthRequest, res: Response) => {
    try {
        const { title, content, isPublic } = createNoteSchema.parse(req.body);
        const userId = req.user!.userId;

        const note = await prisma.note.create({
            data: {
                title,
                content,
                ownerId: userId,
                isPublic: isPublic || false
            },
            include: { owner: { select: { id: true, username: true } } }
        });

        await logActivity(userId, 'CREATED_NOTE', note.id, `Created note: ${title}`);
        res.status(201).json(note);
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: error.errors });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
};

export const getNotes = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const { search } = req.query;

        const whereClause: any = {
            OR: [
                { ownerId: userId },
                { collaborators: { some: { id: userId } } }
            ]
        };

        if (search) {
            whereClause.AND = {
                OR: [
                    { title: { contains: String(search), mode: 'insensitive' } },
                    { content: { contains: String(search), mode: 'insensitive' } }
                ]
            };
        }

        const notes = await prisma.note.findMany({
            where: whereClause,
            include: { owner: { select: { id: true, username: true } } },
            orderBy: { updatedAt: 'desc' }
        });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getNote = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        const note = await prisma.note.findUnique({
            where: { id: Number(id) },
            include: {
                owner: { select: { id: true, username: true } },
                collaborators: { select: { id: true, username: true, email: true } }
            }
        });

        if (!note) return res.status(404).json({ error: 'Note not found' });

        if (note.isPublic) {
            return res.json(note);
        }

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const isCollaborator = note.collaborators.some(c => c.id === userId);
        if (note.ownerId !== userId && !isCollaborator) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(note);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateNote = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user!.userId;
        const data = updateNoteSchema.parse(req.body);

        const note = await prisma.note.findUnique({
            where: { id: Number(id) },
            include: { collaborators: true }
        });

        if (!note) return res.status(404).json({ error: 'Note not found' });

        // Allow owner or collaborators to edit
        const isCollaborator = note.collaborators.some(c => c.id === userId);
        if (note.ownerId !== userId && !isCollaborator) return res.status(403).json({ error: 'Access denied' });

        const updatedNote = await prisma.note.update({
            where: { id: Number(id) },
            data,
            include: { owner: { select: { id: true, username: true } } }
        });

        await logActivity(userId, 'UPDATED_NOTE', Number(id), `Updated note: ${updatedNote.title}`);
        res.json(updatedNote);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteNote = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user!.userId;

        const note = await prisma.note.findUnique({ where: { id: Number(id) } });

        if (!note) return res.status(404).json({ error: 'Note not found' });
        if (note.ownerId !== userId) return res.status(403).json({ error: 'Access denied' });

        await prisma.note.delete({ where: { id: Number(id) } });
        await logActivity(userId, 'DELETED_NOTE', Number(id), `Deleted note title: ${note.title}`);
        res.sendStatus(204);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};


export const addCollaborator = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { email } = req.body;
        const userId = req.user!.userId;

        const note = await prisma.note.findUnique({ where: { id: Number(id) } });
        if (!note) return res.status(404).json({ error: 'Note not found' });
        if (note.ownerId !== userId) return res.status(403).json({ error: 'Only owner can add collaborators' });

        const userToAdd = await prisma.user.findUnique({ where: { email } });
        if (!userToAdd) return res.status(404).json({ error: 'User not found' });

        await prisma.note.update({
            where: { id: Number(id) },
            data: { collaborators: { connect: { id: userToAdd.id } } }
        });

        await logActivity(userId, 'ADDED_COLLABORATOR', Number(id), `Added ${email}`);
        res.json({ message: 'Collaborator added' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};


export const removeCollaborator = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { userId: collaboratorId } = req.body;
        const userId = req.user!.userId;

        const note = await prisma.note.findUnique({ where: { id: Number(id) } });
        if (!note) return res.status(404).json({ error: 'Note not found' });
        if (note.ownerId !== userId) return res.status(403).json({ error: 'Only owner can remove collaborators' });

        await prisma.note.update({
            where: { id: Number(id) },
            data: { collaborators: { disconnect: { id: Number(collaboratorId) } } }
        });

        await logActivity(userId, 'REMOVED_COLLABORATOR', Number(id), 'Removed collaborator');
        res.json({ message: 'Collaborator removed' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
