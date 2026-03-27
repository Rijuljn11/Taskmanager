import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function TaskForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', status: 'TODO', assignedToId: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users').then(r => setUsers(r.data)).catch(() => {});
    if (isEdit) {
      api.get(`/tasks/${id}`).then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description || '',
          status: data.status,
          assignedToId: data.assignedTo?.id || '',
        });
      });
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = { ...form, assignedToId: form.assignedToId || null };
    try {
      if (isEdit) await api.put(`/tasks/${id}`, payload);
      else await api.post('/tasks', payload);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Task' : 'New Task'}</h1>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input className="w-full border p-3 rounded-lg" value={form.title}
              onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea className="w-full border p-3 rounded-lg" rows={3} value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select className="w-full border p-3 rounded-lg" value={form.status}
              onChange={e => setForm({...form, status: e.target.value})}>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Assign To</label>
            <select className="w-full border p-3 rounded-lg" value={form.assignedToId}
              onChange={e => setForm({...form, assignedToId: e.target.value})}>
              <option value="">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700">
              {isEdit ? 'Update Task' : 'Create Task'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')}
              className="flex-1 border p-3 rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}