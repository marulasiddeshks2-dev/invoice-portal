import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getInvoice, updateInvoice, getPayments, recordPayment } from '../services/invoiceService';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

export default function InvoiceDetail() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const [invoice,      setInvoice]      = useState(null);
  const [payments,     setPayments]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [payForm,      setPayForm]      = useState({
    amount: '', payment_date: new Date().toISOString().split('T')[0], method: 'Cash', note: ''
  });
  const [showPayForm,  setShowPayForm]  = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');

  // FIX: Wrap fetchData in useCallback so it can be safely listed in the
  // useEffect dependency array without causing an infinite re-render loop.
  // The original code defined fetchData inside the component without useCallback,
  // which meant ESLint's exhaustive-deps rule would warn, and adding it to deps
  // without useCallback would cause infinite loops.
  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([getInvoice(id), getPayments(id)])
      .then(([invRes, payRes]) => {
        setInvoice(invRes.data);
        setPayments(payRes.data);
        setStatusUpdate(invRes.data.status);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatusUpdate(newStatus);
    await updateInvoice(id, { status: newStatus });
    fetchData();
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    await recordPayment({ ...payForm, invoice_id: id });
    setPayForm({
      amount: '', payment_date: new Date().toISOString().split('T')[0], method: 'Cash', note: ''
    });
    setShowPayForm(false);
    fetchData();
  };

  const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const balance   = invoice ? parseFloat(invoice.total) - totalPaid : 0;

  if (loading)  return <div className="min-h-screen bg-light"><Navbar /><p className="p-8 text-gray-400">Loading...</p></div>;
  if (!invoice) return <div className="min-h-screen bg-light"><Navbar /><p className="p-8 text-red-400">Invoice not found.</p></div>;

  return (
    <div className="min-h-screen bg-light">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{invoice.invoice_number}</h1>
            <p className="text-gray-500 text-sm mt-1">
              Client: <span className="font-medium">{invoice.client_name}</span>
            </p>
          </div>
          <div className="flex gap-3 items-center">
            <select value={statusUpdate} onChange={handleStatusChange}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              {['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button onClick={() => navigate('/invoices')}
              className="bg-white border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-light transition">
              ← Back
            </button>
          </div>
        </div>

        {/* Invoice Info */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-sm">
            <div>
              <p className="text-gray-400">Status</p>
              <StatusBadge status={invoice.status} />
            </div>
            <div>
              <p className="text-gray-400">Issue Date</p>
              <p className="font-medium">{invoice.issue_date}</p>
            </div>
            <div>
              <p className="text-gray-400">Due Date</p>
              <p className="font-medium">{invoice.due_date}</p>
            </div>
            <div>
              <p className="text-gray-400">Tax Rate</p>
              <p className="font-medium">{invoice.tax_rate}%</p>
            </div>
          </div>

          {/* Line Items */}
          <table className="w-full text-sm mb-4">
            <thead className="bg-light text-gray-600 text-left">
              <tr>
                <th className="px-4 py-2 rounded-l-lg">Description</th>
                <th className="px-4 py-2">Qty</th>
                <th className="px-4 py-2">Unit Price</th>
                <th className="px-4 py-2 rounded-r-lg text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, i) => (
                <tr key={i} className="border-b">
                  <td className="px-4 py-3">{item.description}</td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">${parseFloat(item.unit_price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-medium">${parseFloat(item.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex flex-col items-end gap-1 text-sm">
            <div className="flex gap-16">
              <span className="text-gray-500">Subtotal</span>
              <span>${parseFloat(invoice.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex gap-16">
              <span className="text-gray-500">Tax ({invoice.tax_rate}%)</span>
              <span>${(parseFloat(invoice.total) - parseFloat(invoice.subtotal)).toFixed(2)}</span>
            </div>
            <div className="flex gap-16 text-base font-bold">
              <span>Total</span>
              <span className="text-primary">${parseFloat(invoice.total).toFixed(2)}</span>
            </div>
          </div>

          {invoice.notes && (
            <div className="mt-4 pt-4 border-t text-sm text-gray-500">
              <span className="font-medium">Notes: </span>{invoice.notes}
            </div>
          )}
        </div>

        {/* Payments Section */}
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800">Payments 💳</h2>
            {balance > 0 && (
              <button onClick={() => setShowPayForm(!showPayForm)}
                className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition">
                {showPayForm ? 'Cancel' : '+ Record Payment'}
              </button>
            )}
          </div>

          {/* Payment Summary */}
          <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <p className="text-gray-500">Total Paid</p>
              <p className="font-bold text-green-600">${totalPaid.toFixed(2)}</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3 text-center">
              <p className="text-gray-500">Balance Due</p>
              <p className="font-bold text-red-500">${balance.toFixed(2)}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <p className="text-gray-500">Invoice Total</p>
              <p className="font-bold text-primary">${parseFloat(invoice.total).toFixed(2)}</p>
            </div>
          </div>

          {/* Record Payment Form */}
          {showPayForm && (
            <form onSubmit={handlePayment} className="grid grid-cols-2 gap-4 mb-4 bg-light rounded-xl p-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount *</label>
                <input type="number" value={payForm.amount} required
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  max={balance} step="0.01" placeholder="0.00"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Payment Date *</label>
                <input type="date" value={payForm.payment_date} required
                  onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Method</label>
                <select value={payForm.method}
                  onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  {['Cash', 'Bank Transfer', 'Credit Card', 'UPI', 'Cheque'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Note</label>
                <input type="text" value={payForm.note}
                  onChange={(e) => setPayForm({ ...payForm, note: e.target.value })}
                  placeholder="Optional note"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="col-span-2">
                <button type="submit"
                  className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition">
                  Save Payment
                </button>
              </div>
            </form>
          )}

          {/* Payment History */}
          {payments.length === 0 ? (
            <p className="text-gray-400 text-sm">No payments recorded yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Method</th>
                  <th className="pb-2">Note</th>
                  <th className="pb-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} className="border-b hover:bg-light transition">
                    <td className="py-2">{p.payment_date}</td>
                    <td className="py-2">{p.method}</td>
                    <td className="py-2 text-gray-400">{p.note || '—'}</td>
                    <td className="py-2 text-right font-semibold text-green-600">
                      +${parseFloat(p.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
