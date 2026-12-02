import axiosClient from './axiosClient';

export const getUsers = async () => {
  const { data } = await axiosClient.get('/users');
  return data.data?.users || [];
};

export const updateUserById = async (id, payload) => {
  const { data } = await axiosClient.patch(`/users/${id}`, payload);
  return data.data?.user;
};

export const updateUserRole = async (id, role) => {
  const { data } = await axiosClient.patch(`/users/${id}/role`, { role });
  return data.data?.user;
};
