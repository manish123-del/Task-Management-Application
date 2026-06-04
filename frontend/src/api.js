import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("task_manager_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(credentials) {
  const response = await api.post("/login", credentials);
  return response.data;
}

export async function registerUser(data) {
  const response = await api.post("/register", data);
  return response.data;
}

export async function fetchTasks() {
  const response = await api.get("/tasks");
  return response.data;
}

export async function createTask(task) {
  const response = await api.post("/tasks", task);
  return response.data;
}

export async function updateTask(id, task) {
  const response = await api.put(`/tasks/${id}`, task);
  return response.data;
}

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
}
