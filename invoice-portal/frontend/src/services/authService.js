export const register = async (data) => {
  localStorage.setItem("user", JSON.stringify(data));
  return { data: { success: true, user: data } };
};

export const login = async (data) => {
  localStorage.setItem("user", JSON.stringify(data));
  return { data: { success: true, user: data } };
};

export const logout = async () => {
  localStorage.removeItem("user");
  return { data: { success: true } };
};
