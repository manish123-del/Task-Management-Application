# Task Management Application

A full-stack task management web application for creating, updating, and tracking tasks.

## Features

- User authentication with email/password
- CRUD operations for tasks
- Real-time updates using Socket.IO
- Responsive UI for desktop and mobile

## Project Structure

- `backend/` - Express API server with SQLite storage
- `frontend/` - React + Vite client app

## Run locally

1. Install dependencies:
   - `npm install --prefix backend`
   - `npm install --prefix frontend`

2. Start backend:
   - `npm start --prefix backend`

3. Start frontend:
   - `npm run dev --prefix frontend`

4. Open `http://localhost:5173`

## Notes

- The backend listens on `http://localhost:4000`
- The frontend uses token-based auth stored in `localStorage`
- Real-time task updates are broadcast to connected clients
