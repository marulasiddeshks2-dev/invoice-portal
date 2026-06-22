import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInvoices, deleteInvoice } from '../services/invoiceService';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('');

  const fetchInvoices = (status = '') => {
    setLoading(true);
    getInvoices(status)
      .then(res => setInvoices(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInvoices(); }, []);

  const handleFilter = (status) => {
    setFilter(status);
    fetchInvoices(status);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    await deleteInvoice(id);
    fetchInvoices(filter);
  };

  const filters = ['', 'Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'];

  return (
    <div className="min-h-screen bg-light">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Invoices 🧾</h1>
          <Link to="/invoices/new"
            className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition">
            + New Invoice
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {filters.map(f => (
            <button key={f}
              onClick={() => handleFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition
                ${filter === f
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-600 border border-gray-300 hover:bg-light'
                }`}>
              {f || 'All'}
            </button>
          ))}
        </div>

        {/* Invoices Table */}
        {loading ? (
          <p className="text-gray-400">Loading invoices...</p>
        ) : invoices.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-400">
            No invoices found. Create your first invoice!
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-light border-b">
                <tr className="text-left text-gray-600">
                  <th className="px-6 py-4">Invoice #</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Issue Date</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, i) => (
                  <tr key={inv.id}
                    className={`border-b hover:bg-light transition ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                    <td className="px-6 py-4">
                      <Link to={`/invoices/${inv.id}`}
                        className="text-primary font-semibold hover:underline">
                        {inv.invoice_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{inv.client_name}</td>
                    <td className="px-6 py-4 text-gray-500">{inv.issue_date}</td>
                    <td className="px-6 py-4 text-gray-500">{inv.due_date}</td>
                    <td className="px-6 py-4 font-bold text-gray-800">
                      ${parseFloat(inv.total).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-6 py-4 flex gap-3">
                      <Link to={`/invoices/${inv.id}`}
                        className="text-primary hover:underline text-xs font-medium">
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(inv.id)}
                        className="text-red-400 hover:text-red-600 text-xs font-medium transition">
                        Delete
                      </button>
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
