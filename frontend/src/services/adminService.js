import api from "./api.js";

const authConfig = (params) => {
  const token = localStorage.getItem("token");
  return {
    ...(params ? { params } : {}),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
};

export const getRevenueStats = async (period = "monthly") => {
  const response = await api.get(
    "/admin/stats/revenue",
    authConfig({ period })
  );
  return response.data;
};

export const registerVenue = async (data) => {
  const response = await api.post("/admin/venues", data, authConfig());
  return response.data;
};

export const getVenuesByCity = async (params = {}) => {
  const response = await api.get("/admin/venues", authConfig(params));
  return response.data;
};

export const toggleVenueListing = async (venueId, data) => {
  const response = await api.patch(
    `/admin/venues/${venueId}/listing`,
    data,
    authConfig()
  );
  return response.data;
};

export const getCityAndTheaterAnalytics = async (params = {}) => {
  const response = await api.get(
    "/admin/analytics/activity",
    authConfig(params)
  );
  return response.data;
};

export const getAllUsers = async (params = {}) => {
  const response = await api.get("/admin/users", authConfig(params));
  return response.data;
};

export const updateUserVerification = async (userId, data) => {
  const response = await api.patch(
    `/admin/users/${userId}/verify`,
    data,
    authConfig()
  );
  return response.data;
};

export const updateUserRole = async (userId, data) => {
  const response = await api.patch(
    `/admin/users/${userId}/role`,
    data,
    authConfig()
  );
  return response.data;
};

export const getAllEventsForAdmin = async (params = {}) => {
  const response = await api.get("/admin/events", authConfig(params));
  return response.data;
};

export const updateEventApproval = async (eventId, data) => {
  const response = await api.patch(
    `/admin/events/${eventId}/approval`,
    data,
    authConfig()
  );
  return response.data;
};

export const getAllBookingsForAdmin = async (params = {}) => {
  const response = await api.get("/admin/bookings", authConfig(params));
  return response.data;
};

export const getAllPaymentsForAdmin = async (params = {}) => {
  const response = await api.get("/admin/payments", authConfig(params));
  return response.data;
};

export const createBookTheater = async (data) => {
  const response = await api.post("/admin/book-theaters", data, authConfig());
  return response.data;
};

export const getBookTheaters = async (params = {}) => {
  const response = await api.get("/admin/book-theaters", authConfig(params));
  return response.data;
};

export const updateBookTheater = async (id, data) => {
  const response = await api.patch(
    `/admin/book-theaters/${id}`,
    data,
    authConfig()
  );
  return response.data;
};

export const deleteBookTheater = async (id) => {
  const response = await api.delete(
    `/admin/book-theaters/${id}`,
    authConfig()
  );
  return response.data;
};
