function TaskCard({ task, onEdit, onDelete }) {
  const statusClass = task.status.replace(/\s+/g, '-');

  return (
    <div className="task-card">
      <div className="task-card-header">
        <div>
          <h3>{task.title}</h3>
          <span className={`status-pill ${statusClass}`}>{task.status}</span>
        </div>
        <div className="task-actions">
          <button className="button small" onClick={() => onEdit(task)}>Edit</button>
          <button className="button danger small" onClick={() => onDelete(task.id)}>Delete</button>
        </div>
      </div>
      <p>{task.description || 'No description yet.'}</p>
      <p className="meta">Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Not set'}</p>
    </div>
  );
}

export default TaskCard;
