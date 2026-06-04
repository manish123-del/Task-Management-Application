import { useEffect, useMemo, useState } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from '../api';
import TaskCard from '../components/TaskCard';

const statuses = ['todo', 'in progress', 'done'];

function Tasks({ socket }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('todo');
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  const loadTasks = async () => {
    const data = await fetchTasks();
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    socket.on('taskCreated', loadTasks);
    socket.on('taskUpdated', loadTasks);
    socket.on('taskDeleted', loadTasks);

    return () => {
      socket.off('taskCreated', loadTasks);
      socket.off('taskUpdated', loadTasks);
      socket.off('taskDeleted', loadTasks);
    };
  }, [socket]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setStatus('todo');
    setEditing(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editing) {
        await updateTask(editing.id, { title, description, dueDate, status });
        setMessage('Task updated successfully');
      } else {
        await createTask({ title, description, dueDate, status });
        setMessage('Task created successfully');
      }
      resetForm();
      loadTasks();
    } catch (error) {
      setMessage('Unable to save task');
    }
  };

  const startEdit = (task) => {
    setEditing(task);
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.due_date ? task.due_date.slice(0, 10) : '');
    setStatus(task.status);
  };

  const handleDelete = async (id) => {
    await deleteTask(id);
    loadTasks();
  };

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => a.status.localeCompare(b.status) || new Date(b.created_at) - new Date(a.created_at));
  }, [tasks]);

  return (
    <div className="tasks-page">
      <section className="task-form-panel">
        <div className="panel-header">
          <h2>{editing ? 'Edit Task' : 'Create a new Task'}</h2>
          {message && <div className="alert success">{message}</div>}
        </div>
        <form onSubmit={handleSubmit} className="task-form">
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="4" />
          </label>
          <div className="row-grid">
            <label>
              Due date
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {statuses.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button className="button">{editing ? 'Update Task' : 'Add Task'}</button>
            {editing && <button type="button" className="button secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="task-list-panel">
        <div className="panel-header">
          <h2>Task List</h2>
          <span>{tasks.length} tasks</span>
        </div>
        <div className="task-list">
          {sortedTasks.length > 0 ? (
            sortedTasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={startEdit} onDelete={handleDelete} />
            ))
          ) : (
            <div className="empty-state">No tasks yet. Create your first task!</div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Tasks;
