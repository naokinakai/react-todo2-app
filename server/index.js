import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();
app.use(cors({ origin:"http://localhost:5173" })); //Viteのデフォルトポート
app.use(express.json());

// DB初期化
const db = new Database("./db.sqlite");
db.pragma("journal_mode = WAL");
db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`);

// 取得
app.get("/todos", (req, res) => {
    const rows = db.prepare("SELECT id, text, done FROM todos ORDER BY created_at DESC").all();
    res.json(rows.map(r => ({ ...r, done: !!r.done })));
});

// 追加
app.post("/todos", (req, res) => {
    const { id, text, done = false } = req.body || {};
    if (!id || !text?.trim()) return res.status(400).json({ error:"id and text are required" });
    db.prepare("INSERT INTO todos (id, text, done) VALUES (?, ?, ?)").run(id, text.trim(), done ? 1 : 0);
    res.status(201).json({ id, text: text.trim(), done: !!done });
});

// 更新（完了トグルなど）
app.patch("/todos/:id", (req, res) => {
    const { id } = req.params;
    const { text, done } = req.body || {};
    const todo = db.prepare("SELECT id FROM todos WHERE id = ?").get(id);
    if (!todo) return res.status(404).json({ error:"not found" });

    if (typeof text === "string") {
        db.prepare("UPDATE todos SET text = ? WHERE id = ?").run(text.trim(), id);
    }
    if (typeof done === "boolean") {
        db.prepare("UPDATE todos SET done = ? WHERE id = ?").run(done ? 1 : 0, id);
    }
    const updated = db.prepare("SELECT id, text, done FROM todos WHERE id = ?").get(id);
    res.json({ ...updated, done: !!updated.done });
});

// 削除
app.delete("/todos/:id", (req, res) => {
    const { id } = req.params;
    const info = db.prepare("DELETE FROM todos WHERE id = ?").run(id);
    if (!info.changes) return res.status(404).json({ error:"not found" });
    res.status(204).end();
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
});
