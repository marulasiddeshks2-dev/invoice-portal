import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../services/invoiceService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

function StatCard({ label, value, color, icon }) {
  return (
    <div className={`bg-white rounded-2xl shadow p-6 border-l-4 ${color}`}>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{icon} {value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user }  = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-light">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here's a summary of your business today.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading dashboard...</p>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <StatCard label="Total Revenue"    value={`$${parseFloat(data?.revenue || 0).toFixed(2)}`}  color="border-green-500"  icon="💰" />
              <StatCard label="Pending Amount"   value={`$${parseFloat(data?.pending || 0).toFixed(2)}`}  color="border-blue-500"   icon="⏳" />
              <StatCard label="Overdue Invoices" value={data?.overdue_count || 0}                          color="border-red-500"    icon="🚨" />
              <StatCard label="Total Clients"    value={data?.total_clients || 0}                          color="border-purple-500" icon="👥" />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-4 mb-8">
              <Link to="/invoices/new"
                className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition">
                + Create Invoice
              </Link>
              <Link to="/clients"
                className="bg-white border border-primary text-primary px-5 py-2 rounded-lg text-sm font-semibold hover:bg-light transition">
                + Add Client
              </Link>
            </div>

            {/* Recent Invoices */}
            <div className="bg-white rounded-2xl shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">Recent Invoices</h2>
                <Link to="/invoices" className="text-sm text-primary hover:underline">View All →</Link>
              </div>

              {data?.recent_invoices?.length === 0 ? (
                <p className="text-gray-400 text-sm">No invoices yet. Create your first one!</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-2">Invoice #</th>
                      <th className="pb-2">Client</th>
                      <th className="pb-2">Due Date</th>
                      <th className="pb-2">Amount</th>
                      <th className="pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recent_invoices?.map(inv => (
                      <tr key={inv.id} className="border-b hover:bg-light transition">
                        <td className="py-3">
                          <Link to={`/invoices/${inv.id}`} className="text-primary font-medium hover:underline">
                            {inv.invoice_number}
                          </Link>
                        </td>
                        <td className="py-3">{inv.client_name}</td>
                        <td className="py-3">{inv.due_date}</td>
                        <td className="py-3 font-semibold">${parseFloat(inv.total).toFixed(2)}</td>
                        <td className="py-3"><StatusBadge status={inv.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
