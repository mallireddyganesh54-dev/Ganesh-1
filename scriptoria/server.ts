import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("scriptoria.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    idea TEXT NOT NULL,
    screenplay TEXT,
    characters TEXT,
    productionPlan TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/projects", (req, res) => {
    const projects = db.prepare("SELECT * FROM projects ORDER BY createdAt DESC").all();
    res.json(projects);
  });

  app.get("/api/projects/:id", (req, res) => {
    const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
    if (project) {
      res.json(project);
    } else {
      res.status(404).json({ error: "Project not found" });
    }
  });

  app.post("/api/projects", (req, res) => {
    const { title, idea } = req.body;
    const result = db.prepare("INSERT INTO projects (title, idea) VALUES (?, ?)").run(title, idea);
    const newProject = db.prepare("SELECT * FROM projects WHERE id = ?").get(result.lastInsertRowid);
    res.json(newProject);
  });

  app.patch("/api/projects/:id", (req, res) => {
    const { screenplay, characters, productionPlan } = req.body;
    const updates: string[] = [];
    const params: any[] = [];

    if (screenplay !== undefined) {
      updates.push("screenplay = ?");
      params.push(screenplay);
    }
    if (characters !== undefined) {
      updates.push("characters = ?");
      params.push(characters);
    }
    if (productionPlan !== undefined) {
      updates.push("productionPlan = ?");
      params.push(productionPlan);
    }

    if (updates.length > 0) {
      params.push(req.params.id);
      db.prepare(`UPDATE projects SET ${updates.join(", ")} WHERE id = ?`).run(...params);
    }

    const updatedProject = db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
    res.json(updatedProject);
  });

  app.delete("/api/projects/:id", (req, res) => {
    db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
