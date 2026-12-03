import axiosClient from './axiosClient';

const toProductPayload = (productData) => {
  if (productData instanceof FormData) return productData;
  if (productData && productData.imageFile instanceof File) {
    const fd = new FormData();
    fd.append('name', productData.name ?? '');
    fd.append('description', productData.description ?? '');
    fd.append('price', String(productData.price ?? 0));
    fd.append('category', productData.category ?? 'ropa');
    fd.append('size', productData.size ?? 'M');
    fd.append('stock', String(productData.stock ?? 0));
    fd.append('image', productData.imageFile);
    if (productData.image && /^https?:\/\//i.test(productData.image.trim())) {
      fd.append('imageUrl', productData.image.trim());
    }
    return fd;
  }
  return productData;
};

export const getProducts = async () => {
  const { data } = await axiosClient.get('/products');
  return data.data?.products || [];
};

export const createProduct = async (productData) => {
  const payload = toProductPayload(productData);
  const { data } = await axiosClient.post('/products', payload);
  return data.data?.product;
};

export const updateProduct = async (id, productData) => {
  const payload = toProductPayload(productData);
  const { data } = await axiosClient.put(`/products/${id}`, payload);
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

export const getAllOrders = async () => {
  const { data } = await axiosClient.get('/orders/admin/all');
  return data.data?.orders || [];
};

export const updateOrderStatus = async (orderId, status) => {
  const { data } = await axiosClient.patch(`/orders/${orderId}/status`, { status });
  return data.data?.order;
};

export const updateUserProfile = async ({ name, avatarFile }) => {
  const fd = new FormData();
  if (typeof name === 'string') fd.append('name', name);
  if (avatarFile instanceof File) fd.append('avatar', avatarFile);
  const { data } = await axiosClient.put('/auth/profile', fd);
  return data.data?.user;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const { data } = await axiosClient.put('/auth/password', {
    currentPassword,
    newPassword,
  });
  return data;
};