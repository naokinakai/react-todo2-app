const BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

export async function listTodos() {
    const r = await fetch(`${BASE}/todos`);
    if (!r.ok) throw new Error("Failed to fetch");
    return r.json();
}

export async function createTodo({ id, text }) {
    const r = await fetch(`${BASE}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, text, done: false })
    });
    if (!r.ok) throw new Error("Failed to create");
    return r.json();
}

export async function updateTodo(id, patch) {
    const r = await fetch(`${BASE}/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
    });
    if (!r.ok) throw new Error("Failed to update");
    return r.json();
}

export async function deleteTodo(id) {
    const r = await fetch(`${BASE}/todos/${id}`, { method: "DELETE" });
    if (!r.ok && r.status !== 204) throw new Error("Failed to delete");
}