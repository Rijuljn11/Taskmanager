import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const STATUS_COLORS = {
  TODO: 'bg-gray-100 text-gray-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ status: '', assignedTo: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;
      const { data } = await api.get('/tasks', { params });
      setTasks(data);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    api.get('/users').then(r => setUsers(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchTasks(); }, [filters]);

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Task Dashboard</h1>
          <Link to="/tasks/new" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            + New Task
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm">
          <select className="border p-2 rounded-lg flex-1"
            value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
          <select className="border p-2 rounded-lg flex-1"
            value={filters.assignedTo} onChange={e => setFilters({...filters, assignedTo: e.target.value})}>
            <option value="">All Assignees</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <button className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            onClick={() => setFilters({ status: '', assignedTo: '' })}>Clear</button>
        </div>

        {/* Task List */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading tasks...</div>
        ) : error ? (
          <div className="text-center py-12 text-red-500">{error}</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No tasks found. Create one!</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Title', 'Status', 'Assigned To', 'Created By', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{task.title}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{task.assignedTo?.name || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{task.createdBy?.name || '—'}</td>
                    <td className="px-4 py-3 flex gap-2">
                      <Link to={`/tasks/${task.id}/edit`}
                        className="text-indigo-600 hover:underline text-sm">Edit</Link>
                      <button onClick={() => deleteTask(task.id)}
                        className="text-red-500 hover:underline text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}