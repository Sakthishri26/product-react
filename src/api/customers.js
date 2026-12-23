import axios from './axios';

export const getCustomers = async (params) => {
  const { data } = await axios.get('/customers', { params });
  return data;
};

export const createCustomer = async (payload) => {
  const { data } = await axios.post('/customers', payload);
  return data;
};

export const updateCustomer = async ({ id, ...payload }) => {
  const { data } = await axios.put(`/customers/${id}`, payload);
  return data;
};

export const deleteCustomer = async (id) => {
  const { data } = await axios.delete(`/customers/${id}`);
  return data;
};
