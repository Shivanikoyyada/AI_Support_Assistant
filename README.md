# AI Support Assistant (Full Stack Chat Application)

This is a full-stack AI-powered support chat application built using:

- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: SQLite
- AI: OpenAI API

---

## Features

- Session-based chat system
- Chat history stored in SQLite database
- Conversation memory support
- Clean and modern UI
- New Chat option
- REST API architecture

---

## Project Structure

```
project-root/
│
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   └── chat.db (auto-generated)
│
├── frontend/
│   ├── src/
│   ├── App.jsx
│   └── App.css
│
└── README.md
```

---

## Setup Instructions

### 1️⃣ Clone Repository

```
git clone <your-repo-url>
cd <project-folder>
```

---

### 2️⃣ Backend Setup

```
cd backend
npm install
node server.js
```

Server runs on:
```
http://localhost:5000
```

---

### 3️⃣ Frontend Setup

Open new terminal:

```
cd frontend
npm install
npm run dev
```

Frontend runs on:
```
http://localhost:5173
```

---

## API Endpoints

### POST /api/chat
Send a message to AI.

### GET /api/conversations/:sessionId
Get conversation history.
