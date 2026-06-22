const STORAGE_KEY = "clients";

const getStoredClients = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
};

const saveClients = (clients) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
};

export const getClients = async () => {
  return { data: getStoredClients() };
};

export const getClient = async (id) => {
  return {
    data: getStoredClients().find(c => c.id == id)
  };
};

export const createClient = async (data) => {
  const clients = getStoredClients();

  const newClient = {
    id: Date.now(),
    ...data
  };

  clients.push(newClient);
  saveClients(clients);

  return { data: newClient };
};

export const updateClient = async (id, data) => {
  const clients = getStoredClients().map(c =>
    c.id == id ? { ...c, ...data } : c
  );

  saveClients(clients);

  return { data: { success: true } };
};

export const deleteClient = async (id) => {
  const clients = getStoredClients().filter(c => c.id != id);

  saveClients(clients);

  return { data: { success: true } };
};