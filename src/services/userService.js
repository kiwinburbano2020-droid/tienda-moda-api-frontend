import axiosClient from './axiosClient';

export const getUsers = async () => {
  const { data } = await axiosClient.get('/users');
  return data.data?.users || [];
};

export const updateUser = async (id, payload) => {
  const { data } = await axiosClient.patch(`/users/${id}`, payload);
  return data.data?.user;
};

export const changeUserRole = async (id, role) => {
  const { data } = await axiosClient.patch(`/users/${id}/role`, { role });
  return data.data?.user;
};

export const updateUserById = updateUser;
export const updateUserRole = changeUserRole;
