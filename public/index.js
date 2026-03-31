const { useState, useEffect } = React;

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    fetchTodos();
  }, []);

  function fetchTodos() {
    fetch('/api/todos')
      .then((res) => res.json())
      .then(setTodos)
      .catch(console.error);
  }

  function handleAdd(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed }),
    })
      .then((res) => res.json())
      .then((newTodo) => {
        setTodos((prev) => [newTodo, ...prev]);
        setText('');
      })
      .catch(console.error);
  }

  function handleDelete(id) {
    fetch(`/api/todos/${id}`, { method: 'DELETE' })
      .then((res) => {
        if (res.ok) {
          setTodos((prev) => prev.filter((todo) => todo.id !== id));
        }
      })
      .catch(console.error);
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditingText(todo.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText('');
  }

  function saveEdit(id) {
    const trimmed = editingText.trim();
    if (!trimmed) return;

    const todoToUpdate = todos.find((todo) => todo.id === id);
    const done = todoToUpdate ? todoToUpdate.done : false;

    fetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed, done }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setTodos((prev) => prev.map((todo) => (todo.id === id ? updated : todo)));
        cancelEdit();
      })
      .catch(console.error);
  }

  function toggleDone(todo) {
    fetch(`/api/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: todo.text, done: !todo.done }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setTodos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      })
      .catch(console.error);
  }

  return (
    <div className="app-shell">
      <h1>Todo App</h1>
      <form onSubmit={handleAdd} className="todo-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a new todo"
        />
        <button type="submit">Add</button>
      </form>

      <div className="todo-list">
        {todos.length === 0 ? (
          <p className="empty-state">No todos yet. Create one!</p>
        ) : (
          todos.map((todo) => (
            <div key={todo.id} className={`todo-item ${todo.done ? 'done' : ''}`}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggleDone(todo)}
                />
                {editingId === todo.id ? (
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="edit-input"
                  />
                ) : (
                  <span>{todo.text}</span>
                )}
              </label>

              <div className="actions">
                {editingId === todo.id ? (
                  <React.Fragment>
                    <button type="button" onClick={() => saveEdit(todo.id)}>
                      Save
                    </button>
                    <button type="button" onClick={cancelEdit} className="secondary">
                      Cancel
                    </button>
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <button type="button" onClick={() => startEdit(todo)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(todo.id)} className="danger">
                      Delete
                    </button>
                  </React.Fragment>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
