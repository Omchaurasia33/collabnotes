import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

import authRoutes from './routes/auth.routes';
import noteRoutes from './routes/note.routes';

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Basic health check
app.get('/', (req, res) => {
    res.send('CollabNote Backend is running');
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join-note', (noteId) => {
        socket.join(`note-${noteId}`);
        console.log(`User ${socket.id} joined note ${noteId}`);
    });

    socket.on('leave-note', (noteId) => {
        socket.leave(`note-${noteId}`);
        console.log(`User ${socket.id} left note ${noteId}`);
    });

    socket.on('update-note', (data) => {
        const { noteId, content, title } = data;
        // Broadcast to everyone else in the room
        socket.to(`note-${noteId}`).emit('note-updated', { content, title });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
