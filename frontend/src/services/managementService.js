import api from "./api.js";

const authConfig = (params) => {
  const token = localStorage.getItem("token");
  return {
    ...(params ? { params } : {}),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
};

export const getRegisteredTheaters = async (params = {}) => {
  const response = await api.get("/management/theaters", authConfig(params));
  return response.data;
};

export const createBookMovie = async (data) => {
  const response = await api.post("/management/book-movies", data, authConfig());
  return response.data;
};

export const getBookMovies = async () => {
  const response = await api.get("/management/book-movies", authConfig());
  return response.data;
};

export const deleteBookMovie = async (id) => {
  const response = await api.delete(
    `/management/book-movies/${id}`,
    authConfig()
  );
  return response.data;
};

export const createManagementEvent = async (formData) => {
  const token = localStorage.getItem("token");
  const isFormData = formData instanceof FormData;
  const response = await api.post("/management/events", formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(isFormData ? { "Content-Type": "multipart/form-data" } : {}),
    },
  });
  return response.data;
};

export const getManagementEvents = async () => {
  const response = await api.get("/management/events", authConfig());
  return response.data;
};

export const deleteManagementEvent = async (id) => {
  const response = await api.delete(`/management/events/${id}`, authConfig());
  return response.data;
};

export const createMovie = async (formData) => {
  const token = localStorage.getItem("token");
  const response = await api.post("/management/movies", formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getMovies = async (params = {}) => {
  const response = await api.get("/management/movies", authConfig(params));
  return response.data;
};

export const toggleMovieStatus = async (id, data = {}) => {
  const response = await api.patch(
    `/management/movies/${id}/status`,
    data,
    authConfig()
  );
  return response.data;
};

export const deleteMovie = async (id) => {
  const response = await api.delete(`/management/movies/${id}`, authConfig());
  return response.data;
};
