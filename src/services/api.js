const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: userData,
  }),
  registerCustomer: (userData) => apiRequest('/auth/register-customer', {
    method: 'POST',
    body: userData,
  }),
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  }),
  getMe: () => apiRequest('/auth/me'),
};

// Customer API
export const customerAPI = {
  getAll: () => apiRequest('/customers'),
  getById: (id) => apiRequest(`/customers/${id}`),
  create: (data) => apiRequest('/customers', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/customers/${id}`, {
    method: 'PUT',
    body: data,
  }),
  delete: (id) => apiRequest(`/customers/${id}`, {
    method: 'DELETE',
  }),
};

// Fruit API
export const fruitAPI = {
  getByCustomer: (customerId) => apiRequest(`/fruits/customer/${customerId}`),
  getById: (id) => apiRequest(`/fruits/${id}`),
  create: (data) => apiRequest('/fruits', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/fruits/${id}`, {
    method: 'PUT',
    body: data,
  }),
  delete: (id) => apiRequest(`/fruits/${id}`, {
    method: 'DELETE',
  }),
  withdraw: (id, data) => apiRequest(`/fruits/${id}/withdraw`, {
    method: 'POST',
    body: data,
  }),
  addPayment: (id, data) => apiRequest(`/fruits/${id}/payment`, {
    method: 'POST',
    body: data,
  }),
  getBill: (id) => apiRequest(`/fruits/${id}/bill`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiRequest('/dashboard/stats'),
  getActivities: () => apiRequest('/dashboard/activities'),
  getPendingRent: () => apiRequest('/dashboard/pending-rent'),
  getFruitWiseBoxes: () => apiRequest('/dashboard/fruit-wise-boxes'),
};

// Customer Auth API (for customer role - viewing own data)
export const customerAuthAPI = {
  getMyFruits: () => apiRequest('/customer/my-fruits'),
  getMyProfile: () => apiRequest('/customer/my-profile'),
  getMyFruitById: (id) => apiRequest(`/customer/my-fruits/${id}`),
  getMyFruitBill: (id) => apiRequest(`/customer/my-fruits/${id}/bill`),
  getSummary: () => apiRequest('/customer/summary'),
};

