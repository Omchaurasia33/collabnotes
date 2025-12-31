import { Router } from 'express';
import { createNote, getNotes, getNote, updateNote, deleteNote, addCollaborator, removeCollaborator } from '../controllers/note.controller';
import { getNoteActivity } from '../controllers/activity.controller';
import { authenticateToken, optionalAuthenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Routes
router.post('/', authenticateToken, createNote);
router.get('/', authenticateToken, getNotes);
router.get('/:id', optionalAuthenticateToken, getNote);
router.put('/:id', authenticateToken, updateNote);
router.delete('/:id', authenticateToken, deleteNote);

router.post('/:id/collaborators', authenticateToken, addCollaborator);
router.delete('/:id/collaborators', authenticateToken, removeCollaborator);
router.get('/:id/activity', authenticateToken, getNoteActivity);

export default router;
