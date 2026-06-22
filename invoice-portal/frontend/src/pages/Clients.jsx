import { useEffect, useState } from 'react';
import { getClients, createClient, deleteClient } from '../services/clientService';
import Navbar from '../components/Navbar';

export default function Clients() {
  const [clients,  setClients]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ name: '', email: '', phone: '', address: '', company: '' });
  const [error,    setError]    = useState('');

  const fetchClients = () => {
    getClients()
      .then(res => setClients(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchClients(); }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createClient(form);
      setForm({ name: '', email: '', phone: '', address: '', company: '' });
      setShowForm(false);
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create client.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this client?')) return;
    await deleteClient(id);
    fetchClients();
  };

  return (
    <div className="min-h-screen bg-light">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Clients 👥</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition"
          >
            {showForm ? 'Cancel' : '+ Add Client'}
          </button>
        </div>

        {/* Add Client Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4">New Client</h2>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Full Name *', name: 'name',    required: true },
                { label: 'Email',       name: 'email' },
                { label: 'Phone',       name: 'phone' },
                { label: 'Company',     name: 'company' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{f.label}</label>
                  <input
                    name={f.name} value={form[f.name]}
                    onChange={handleChange} required={f.required}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
                <textarea
                  name="address" value={form.address} onChange={handleChange} rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <button type="submit"
                  className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition">
                  Save Client
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Clients List */}
        {loading ? (
          <p className="text-gray-400">Loading clients...</p>
        ) : clients.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-400">
            No clients yet. Add your first client!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {clients.map(client => (
              <div key={client.id} className="bg-white rounded-2xl shadow p-5 flex justify-between items-start">
                <div>
                  <p className="font-bold text-gray-800">{client.name}</p>
                  {client.company && <p className="text-sm text-gray-500">{client.company}</p>}
                  {client.email   && <p className="text-sm text-gray-400">{client.email}</p>}
                  {client.phone   && <p className="text-sm text-gray-400">{client.phone}</p>}
                </div>
                <button
                  onClick={() => handleDelete(client.id)}
                  className="text-red-400 hover:text-red-600 text-xs font-semibold transition"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
