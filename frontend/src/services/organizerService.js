import api from "./api.js";

const authConfig = (params) => {
  const token = localStorage.getItem("token");
  return {
    ...(params ? { params } : {}),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
};

export const getAvailableTheaters = async (params = {}) => {
  const response = await api.get("/organizer/theaters", authConfig(params));
  return response.data;
};

export const createBookTheater = async (data) => {
  const response = await api.post(
    "/organizer/book-theaters",
    data,
    authConfig()
  );
  return response.data;
};

export const getBookTheaters = async (params = {}) => {
  const response = await api.get("/organizer/book-theaters", authConfig(params));
  return response.data;
};

export const updateBookTheater = async (id, data) => {
  const response = await api.patch(
    `/organizer/book-theaters/${id}`,
    data,
    authConfig()
  );
  return response.data;
};

export const deleteBookTheater = async (id) => {
  const response = await api.delete(
    `/organizer/book-theaters/${id}`,
    authConfig()
  );
  return response.data;
};
