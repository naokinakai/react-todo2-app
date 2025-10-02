import { useEffect, useState } from 'react';
import "./styles/App.scss";
import { listTodos, createTodo, updateTodo, deleteTodo } from './api';

export default function App() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await listTodos();
        setTodos(data);
      } catch (e) {
        console.error(e); //コンソールに表示
        setErr("読み込みに失敗しました");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;

    const temp = { id: crypto.randomUUID?.() || String(Date.now()), text: t, done: false };
    setTodos((xs) => [temp, ...xs]); // 楽観的更新

    try {
      const saved = await createTodo(temp);
      // サーバー内容で置き換え(ずれ対策)
      setTodos((xs) => [saved, ...xs.filter((x) => x.id !== temp.id)]);
      setText("");
    } catch {
      setTodos((xs) => xs.filter((x) => x.id !== temp.id));
      alert("保存に失敗しました");
    }
  };

  const toggle = async (id) => {
    const target = todos.find((x) => x.id === id);
    if (!target) return;
    const next = !target.done;
    setTodos((xs) => xs.map((x) => (x.id === id ? { ...x, done: next } : x)));

    try {
      await updateTodo(id, { done: next });
    } catch {
      setTodos((xs) => xs.map((x) => (x.id === id ? { ...x, done: !next } : x)));
      alert("更新に失敗しました");
    }
  };

  const remove = async (id) => {
    const backup = todos;
    setTodos((xs) => xs.filter((x) => x.id !== id));
    try {
      await deleteTodo(id);
    } catch {
      setTodos(backup);
      alert("削除に失敗しました");
    }
  };

  return (
    <div className="app">
      <h1>Todo</h1>

      <form className="form" onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="やることを入力"
        />
        <button>追加</button>
      </form>

      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <ul className="list">
          {todos.map((t) => (
            <li key={t.id}>
              <label>
                <input
                  type="checkbox"
                  checked={!!t.done}
                  onChange={() => toggle(t.id)}
                />
                <span className={`text ${t.done ? "done" : ""}`}>{t.text}</span>
              </label>
              <button className="remove" onClick={() => remove(t.id)}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
