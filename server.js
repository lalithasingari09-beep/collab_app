import express from "express";
import http from "http";
import jwt from "jsonwebtoken";
import bodyParser from "body-parser";
import cors from "cors";
import { WebSocketServer } from "ws";
import pg from "pg";
import Redis from "ioredis";
import { setupWSConnection } from "y-websocket/bin/utils.js";

const JWT_SECRET = process.env.JWT_SECRET || "devsecret";
const PORT = process.env.PORT || 4000;

// Postgres
const { Pool } = pg;
const pgPool = new Pool({
  connectionString: process.env.PG_CONN || "postgres://postgres:postgres@localhost:5432/collab"
});

// Redis
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Simple username login (demo)
app.post("/api/auth/login", async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: "username required" });
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
});

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).send({ error: "no auth" });
  const token = auth.replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).send({ error: "invalid token" });
  }
}

app.get("/api/docs", authMiddleware, async (req, res) => {
  const { rows } = await pgPool.query("SELECT id, title, created_by, created_at, updated_at FROM documents ORDER BY updated_at DESC LIMIT 200");
  res.json(rows);
});

app.post("/api/docs", authMiddleware, async (req, res) => {
  const { title } = req.body;
  const created_by = req.user.username;
  const { rows } = await pgPool.query(
    `INSERT INTO documents(title, created_by) VALUES ($1, $2) RETURNING id, title`,
    [title, created_by]
  );
  await redis.del("cache:doc_list");
  res.json(rows[0]);
});

app.get("/api/docs/:id/chat", authMiddleware, async (req, res) => {
  const docId = req.params.id;
  const { rows } = await pgPool.query(
    `SELECT id, sender, message, created_at FROM chat_messages WHERE document_id = $1 ORDER BY created_at DESC LIMIT 200`,
    [docId]
  );
  res.json(rows.reverse());
});

app.post("/api/docs/:id/chat", authMiddleware, async (req, res) => {
  const docId = req.params.id, message = req.body.message;
  const sender = req.user.username;
  const { rows } = await pgPool.query(
    `INSERT INTO chat_messages(document_id, sender, message) VALUES ($1,$2,$3) RETURNING id, created_at`,
    [docId, sender, message]
  );
  const chatMessage = { id: rows[0].id, sender, message, created_at: rows[0].created_at };
  await redis.publish(`doc:${docId}:chat`, JSON.stringify(chatMessage));
  res.json(chatMessage);
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (conn, req) => {
  // For demo: no JWT check on WS; in production validate token from query or headers
  setupWSConnection(conn, req);
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
