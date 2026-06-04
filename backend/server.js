import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import http from "http";
import { Server as SocketIO } from "socket.io";
import { openDb } from "./db.js";

const app = express();
const server = http.createServer(app);
const io = new SocketIO(server, { cors: { origin: "http://localhost:5173" } });
const SECRET = "task-manager-secret-key";
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token)
    return res.status(401).json({ message: "Authentication required" });

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email, and password are required" });
  }

  const db = await openDb();
  const existing = await db.get("SELECT id FROM users WHERE email = ?", email);
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const result = await db.run(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    name,
    email,
    password_hash,
  );

  const user = { id: result.lastID, name, email };
  const token = jwt.sign(user, SECRET, { expiresIn: "6h" });
  res.json({ token, user });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const db = await openDb();
  const user = await db.get("SELECT * FROM users WHERE email = ?", email);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const payload = { id: user.id, name: user.name, email: user.email };
  const token = jwt.sign(payload, SECRET, { expiresIn: "6h" });
  res.json({ token, user: payload });
});

app.get("/api/tasks", authenticateToken, async (req, res) => {
  const db = await openDb();
  const tasks = await db.all(
    "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
    req.user.id,
  );
  res.json(tasks);
});

app.post("/api/tasks", authenticateToken, async (req, res) => {
  const { title, description, dueDate, status } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  const now = new Date().toISOString();
  const db = await openDb();
  const result = await db.run(
    "INSERT INTO tasks (user_id, title, description, status, due_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    req.user.id,
    title,
    description || "",
    status || "todo",
    dueDate || null,
    now,
    now,
  );

  const task = await db.get("SELECT * FROM tasks WHERE id = ?", result.lastID);
  io.emit("taskCreated", task);
  res.status(201).json(task);
});

app.put("/api/tasks/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, dueDate, status } = req.body;
  const now = new Date().toISOString();
  const db = await openDb();
  const task = await db.get(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
    id,
    req.user.id,
  );

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  await db.run(
    "UPDATE tasks SET title = ?, description = ?, status = ?, due_date = ?, updated_at = ? WHERE id = ?",
    title || task.title,
    description ?? task.description,
    status || task.status,
    dueDate || task.due_date,
    now,
    id,
  );

  const updated = await db.get("SELECT * FROM tasks WHERE id = ?", id);
  io.emit("taskUpdated", updated);
  res.json(updated);
});

app.delete("/api/tasks/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const db = await openDb();
  const task = await db.get(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
    id,
    req.user.id,
  );

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  await db.run("DELETE FROM tasks WHERE id = ?", id);
  io.emit("taskDeleted", { id: Number(id), userId: req.user.id });
  res.json({ message: "Task deleted" });
});

server.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
