const STORAGE_KEY = "invoices";

const getStoredInvoices = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
};

const saveInvoices = (invoices) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
};

export const getInvoices = async (status = '') => {
  const invoices = getStoredInvoices();

  if (!status) return { data: invoices };

  if (status === 'Overdue') {
    return {
      data: invoices.filter(
        inv =>
          inv.status !== 'Paid' &&
          inv.due_date &&
          new Date(inv.due_date) < new Date()
      )
    };
  }

  return {
    data: invoices.filter(
      inv =>
        String(inv.status).toLowerCase() ===
        String(status).toLowerCase()
    )
  };
};

export const getInvoice = async (id) => {
  return {
    data: getStoredInvoices().find(
      i => String(i.id) === String(id)
    )
  };
};

export const createInvoice = async (data) => {
  const invoices = getStoredInvoices();
  const clients = JSON.parse(localStorage.getItem("clients") || "[]");

  const client = clients.find(
    c => String(c.id) === String(data.client_id)
  );

  const subtotal = (data.items || []).reduce(
    (sum, item) =>
      sum +
      (Number(item.quantity) || 0) *
      (Number(item.unit_price) || 0),
    0
  );

  const taxAmount =
    subtotal * ((Number(data.tax_rate) || 0) / 100);

  const total = subtotal + taxAmount;

  const invoice = {
    id: Date.now(),
    invoice_number: "INV-" + Date.now(),
    client_name: client?.name || "Unknown Client",
    total,
    ...data
  };

  invoices.push(invoice);
  saveInvoices(invoices);

  return { data: invoice };
};

export const updateInvoice = async (id, data) => {
  const invoices = getStoredInvoices().map(i =>
    String(i.id) === String(id)
      ? { ...i, ...data }
      : i
  );

  saveInvoices(invoices);

  return { data: { success: true } };
};

export const deleteInvoice = async (id) => {
  const invoices = getStoredInvoices().filter(
    i => String(i.id) !== String(id)
  );

  saveInvoices(invoices);

  return { data: { success: true } };
};

export const getDashboard = async () => {
  const invoices = getStoredInvoices();
  const clients = JSON.parse(localStorage.getItem("clients") || "[]");

  return {
    data: {
      revenue: invoices.reduce(
        (sum, inv) => sum + Number(inv.total || 0),
        0
      ),
      pending: invoices
        .filter(inv => inv.status !== "Paid")
        .reduce(
          (sum, inv) => sum + Number(inv.total || 0),
          0
        ),
      overdue_count: invoices.filter(
        inv =>
          inv.status !== "Paid" &&
          inv.due_date &&
          new Date(inv.due_date) < new Date()
      ).length,
      total_clients: clients.length,
      recent_invoices: invoices.slice(-5).reverse()
    }
  };
};

export const getPayments = async () => {
  return { data: [] };
};

export const recordPayment = async (data) => {
  return { data: { success: true, payment: data } };
};