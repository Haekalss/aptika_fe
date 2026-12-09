import { api } from './client';
// ==========================================
// Admin User Management
// ==========================================
export const getAdminUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

export const createAdminUser = async (payload: {
  name: string;
  email: string;
  password?: string;
  role: string;
  bidang_id?: number;
  is_active: number;
  position?: string;
  phone?: string;
}) => {
  const res = await api.post("/admin/users", payload);
  return res.data;
};

export const updateAdminUser = async (
  id: number,
  payload: {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    bidang_id?: number;
    is_active?: number;
    position?: string;
    phone?: string;
  }
) => {
  const res = await api.put(`/admin/users/${id}`, payload);
  return res.data;
};

export const deleteAdminUser = async (id: number) => {
  const res = await api.delete(`/admin/users/${id}`);
  return res.data;
};

