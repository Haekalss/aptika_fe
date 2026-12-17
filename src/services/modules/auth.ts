import { api } from './client';
// â”€â”€â”€ AUTH & MASTER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const getBidangs = async () => {
  const res = await api.get("/bidangs");
  return res.data; // expects { success: true, data: [...] }
};

interface LoginPayload {
  token?: unknown;
  access_token?: unknown;
  user?: Record<string, unknown>;
  data?: {
    token?: unknown;
    access_token?: unknown;
    user?: Record<string, unknown>;
  };
}

export interface LoginResponse {
  access_token: string;
  user?: Record<string, unknown>;
}

export const login = async (email: string, password: string) => {
  const res = await api.post("/login", { email, password });
  const payload: LoginPayload = res.data;
  const token =
    payload.access_token ??
    payload.token ??
    payload.data?.access_token ??
    payload.data?.token;

  if (typeof token !== "string" || token.trim() === "") {
    throw new Error("Respons login tidak berisi token autentikasi.");
  }

  return {
    access_token: token,
    user: payload.user ?? payload.data?.user,
  } satisfies LoginResponse;
};

export const logout = async () => {
  await api.post("/logout");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const requestPasswordResetOtp = async (email: string) => {
  const res = await api.post("/forgot-password", { email });
  return res.data;
};

export const verifyPasswordResetOtp = async (email: string, otp: string) => {
  const res = await api.post("/verify-reset-otp", { email, otp });
  return res.data;
};

export const confirmPasswordResetOtp = async (payload: {
  email: string;
  otp: string;
  password: string;
  password_confirmation: string;
}) => {
  const res = await api.post("/reset-password", payload);
  return res.data;
};

export const getProfile = async () => {
  try {
    const res = await api.get("/profile");
    return res.data;
  } catch (err) {
    try {
      const res = await api.get("/user");
      return res.data;
    } catch (e) {
      throw err;
    }
  }
};

export const updateProfile = async (data: FormData | {
  name: string;
  email: string;
  position?: string;
  phone?: string;
  jabatan?: string;
  no_telp?: string;
  avatar?: string | File | null;
  remove_avatar?: boolean;
}) => {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    const res = await api.post("/profile", data);
    return res.data;
  }

  try {
    const res = await api.patch("/profile", data);
    return res.data;
  } catch (err) {
    try {
      const res = await api.post("/profile", data);
      return res.data;
    } catch (e) {
      throw err;
    }
  }
};

export const updatePassword = async (payload: {
  current_password: string;
  password: string;
  password_confirmation: string;
}) => {
  try {
    const res = await api.put("/password", payload);
    return res.data;
  } catch (err) {
    try {
      const res = await api.put("/profile/password", payload);
      return res.data;
    } catch (e) {
      throw err;
    }
  }
};

