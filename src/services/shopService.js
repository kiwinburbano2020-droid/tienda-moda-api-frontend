import axiosClient from './axiosClient';

export const getProducts = async () => {
  const { data } = await axiosClient.get('/products');
  return data.data?.products || [];
};

export const createProduct = async (productData) => {
  const { data } = await axiosClient.post('/products', productData);
  return data.data?.product;
};

export const updateProduct = async (id, productData) => {
  const { data } = await axiosClient.put(`/products/${id}`, productData);
  return data.data?.product;
};

export const deleteProduct = async (id) => {
  await axiosClient.delete(`/products/${id}`);
};

export const createOrder = async (items) => {
  const { data } = await axiosClient.post('/orders', { items });
  return data.data?.order;
};

export const getOrders = async () => {
  const { data } = await axiosClient.get('/orders');
  return data.data?.orders || [];
};
