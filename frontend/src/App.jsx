import { useEffect, useState } from 'react';
import { Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import Login from './pages/Login';
import Register from './pages/Register';
import Tasks from './pages/Tasks';

const socket = io('http://localhost:4000');

function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('task_manager_user');
    return stored ? JSON.parse(stored) : null;
  });
  const navigate = useNavigate();

  const startSession = (userData, token) => {
    localStorage.setItem('task_manager_user', JSON.stringify(userData));
    localStorage.setItem('task_manager_token', token);
    setUser(userData);
    navigate('/tasks');
  };

  const logout = () => {
    localStorage.removeItem('task_manager_user');
    localStorage.removeItem('task_manager_token');
    setUser(null);
    navigate('/login');
  };

  useEffect(() => {
    socket.on('taskCreated', () => {});
    socket.on('taskUpdated', () => {});
    socket.on('taskDeleted', () => {});
    return () => {
      socket.off('taskCreated');
      socket.off('taskUpdated');
      socket.off('taskDeleted');
    };
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Task Manager</div>
        {user && (
          <div className="topbar-right">
            <span>Hi, {user.name}</span>
            <button className="button secondary" onClick={logout}>Logout</button>
          </div>
        )}
      </header>

      <main className="content">
        <Routes>
          <Route
            path="/"
            element={user ? <Navigate to="/tasks" /> : <Navigate to="/login" />}
          />
          <Route
            path="/login"
            element={<Login onAuth={startSession} />}
          />
          <Route
            path="/register"
            element={<Register onAuth={startSession} />}
          />
          <Route
            path="/tasks"
            element={user ? <Tasks socket={socket} /> : <Navigate to="/login" />}
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
