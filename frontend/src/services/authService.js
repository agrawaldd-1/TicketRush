import api from "./api.js";

export const registerUser = async (data) => {
  const response = await api.post("/auth/register", data);

  if (response.data?.token) {
    localStorage.setItem("token", response.data.token);
  }

  return response.data;
};

export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);

  if (response.data?.token) {
    localStorage.setItem("token", response.data.token);
  }

  return response.data;
};

export const getProfile = async (token = localStorage.getItem("token")) => {
  const response = await api.get("/auth/profile", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  return response.data;
};

export const updateProfile = async (data) => {
  const token = localStorage.getItem("token");

  const response = await api.patch("/auth/profile", data, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  return response.data;
};
