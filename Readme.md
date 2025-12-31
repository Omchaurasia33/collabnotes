# CollabNote

A modern, real-time collaborative note-taking application built with the PERN stack (PostgreSQL, Express, React, Node.js) and TypeScript.

## 🏗️ Architecture

CollabNote is designed as a monolithic repository with separate frontend and backend services.

- **Frontend**: Single Page Application (SPA) built with React, Vite, and Tailwind CSS. It uses `socket.io-client` for real-time updates and `axios` for REST API communication.
- **Backend**: RESTful API built with Node.js, Express, and TypeScript. It utilizes `socket.io` for handling WebSocket connections (rooms per note).
- **Database**: PostgreSQL managed via Prisma ORM.
- **Authentication**: Stateless JWT authentication.

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- npm

### 1. Database Setup
Start the PostgreSQL container:
```bash
docker-compose up -d
```

### 2. Backend Setup
Navigate to the backend directory:
```bash
cd backend
npm install
```

Create a `.env` file in `backend/` with the following:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/collab_db?schema=public"
JWT_SECRET="your_super_secret_key"
PORT=3000
```

Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

Start the server:
```bash
npm run dev
```

### 3. Frontend Setup
Navigate to the frontend directory:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```

## 🗄️ Database Schema

The application uses the following Prisma models:

### User
- **id**: Int (PK)
- **email**: String (Unique)
- **username**: String
- **password**: String (Hashed)
- **notes**: One-to-Many relation with Note (Owner)
- **collaborations**: Many-to-Many relation with Note (Collaborator)

### Note
- **id**: Int (PK)
- **title**: String
- **content**: String
- **ownerId**: Int (FK -> User)
- **isPublic**: Boolean (Default: false)
- **collaborators**: Many-to-Many relation with User
- **activityLogs**: One-to-Many relation with ActivityLog

### ActivityLog
- **id**: Int (PK)
- **action**: String (e.g., 'CREATED_NOTE', 'UPDATED_NOTE')
- **details**: String
- **userId**: Int (FK -> User)
- **noteId**: Int (FK -> Note)
- **createdAt**: DateTime

## 🔌 API Documentation

### Authentication
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Authenticate and receive a JWT.

### Notes
- `GET /api/notes`: Fetch all notes owned by or shared with the user.
- `POST /api/notes`: Create a new note.
- `GET /api/notes/:id`: Fetch a specific note. (Public notes accessible without auth).
- `PUT /api/notes/:id`: Update a note (Owner or Collaborator).
- `DELETE /api/notes/:id`: Delete a note (Owner only).

### Collaboration
- `POST /api/notes/:id/collaborators`: Add a collaborator by email.
- `DELETE /api/notes/:id/collaborators`: Remove a collaborator.
- `GET /api/notes/:id/activity`: Fetch activity history for a note.

### Real-time Events (Socket.io)
- `join-note`: Client joins a note room.
- `leave-note`: Client leaves a note room.
- `update-note`: Client sends update `{ noteId, content, title }`.
- `note-updated`: Server broadcasts update to room.