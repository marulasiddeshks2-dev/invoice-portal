import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients } from '../services/clientService';
import { createInvoice } from '../services/invoiceService';
import Navbar from '../components/Navbar';

const emptyItem = { description: '', quantity: 1, unit_price: 0 };

export default function CreateInvoice() {
  const navigate          = useNavigate();
  const [clients, setClients]   = useState([]);
  const [error,   setError]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [form,    setForm]       = useState({
    client_id:  '',
    issue_date: new Date().toISOString().split('T')[0],
    due_date:   '',
    status:     'Draft',
    tax_rate:   0,
    notes:      '',
  });
  const [items, setItems] = useState([{ ...emptyItem }]);

  useEffect(() => {
    getClients().then(res => setClients(res.data)).catch(console.error);
  }, []);

  const handleFormChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  // FIX: Use functional updater form of setItems to avoid stale closure bugs
  // when handleItemChange is called in rapid succession (e.g., tabbing through fields).
  const handleItemChange = useCallback((index, e) => {
    const { name, value } = e.target;
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [name]: value };
      return updated;
    });
  }, []);

  const addItem    = () => setItems(prev => [...prev, { ...emptyItem }]);
  const removeItem = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));

  // Calculate totals
  const subtotal  = items.reduce((sum, item) =>
    sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0), 0);
  const taxAmount = subtotal * (parseFloat(form.tax_rate) || 0) / 100;
  const total     = subtotal + taxAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await createInvoice({ ...form, items });
      navigate(`/invoices/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create invoice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Create Invoice 🧾</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Invoice Details */}
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4">Invoice Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Client *</label>
                <select name="client_id" value={form.client_id}
                  onChange={handleFormChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">-- Select Client --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
                <select name="status" value={form.status} onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  {['Draft', 'Sent', 'Paid'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Issue Date *</label>
                <input type="date" name="issue_date" value={form.issue_date}
                  onChange={handleFormChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Due Date *</label>
                <input type="date" name="due_date" value={form.due_date}
                  onChange={handleFormChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Tax Rate (%)</label>
                <input type="number" name="tax_rate" value={form.tax_rate}
                  onChange={handleFormChange} min="0" max="100" step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Notes</label>
                <textarea name="notes" value={form.notes} onChange={handleFormChange} rows={2}
                  placeholder="Payment instructions or additional notes..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4">Line Items</h2>
            <div className="space-y-3">
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-6">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">Description</label>}
                    <input
                      name="description" value={item.description}
                      onChange={(e) => handleItemChange(i, e)}
                      placeholder="Service or product description" required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="col-span-2">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">Qty</label>}
                    <input
                      name="quantity" type="number" value={item.quantity}
                      onChange={(e) => handleItemChange(i, e)}
                      min="1" required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="col-span-2">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">Unit Price</label>}
                    <input
                      name="unit_price" type="number" value={item.unit_price}
                      onChange={(e) => handleItemChange(i, e)}
                      min="0" step="0.01" required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="col-span-1">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">Total</label>}
                    <p className="text-sm font-semibold text-gray-700 pt-2">
                      ${((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0)).toFixed(2)}
                    </p>
                  </div>
                  <div className="col-span-1 flex items-end pb-1">
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)}
                        className="text-red-400 hover:text-red-600 text-lg font-bold transition">
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button type="button" onClick={addItem}
              className="mt-4 text-primary text-sm font-semibold hover:underline">
              + Add Line Item
            </button>

            {/* Totals */}
            <div className="mt-6 border-t pt-4 flex flex-col items-end gap-1 text-sm">
              <div className="flex gap-10">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex gap-10">
                <span className="text-gray-500">Tax ({form.tax_rate}%)</span>
                <span className="font-semibold">${taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex gap-10 text-base">
                <span className="font-bold text-gray-800">Total</span>
                <span className="font-bold text-primary">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button type="submit" disabled={loading}
              className="bg-primary text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-secondary transition disabled:opacity-50">
              {loading ? 'Creating...' : 'Create Invoice'}
            </button>
            <button type="button" onClick={() => navigate('/invoices')}
              className="bg-white border border-gray-300 text-gray-600 px-8 py-2.5 rounded-lg font-semibold hover:bg-light transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
