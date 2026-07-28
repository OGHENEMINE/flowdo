import api from "@/lib/axios";
import { AUTH_ENDPOINTS } from "./auth.endpoint";
import type { LoginPayload, UpdateProfilePayload } from "./auth.type";

export const login = async (data: LoginPayload) => {
  const res = await api.post(AUTH_ENDPOINTS.LOGIN.ROUTE, data);
  return res.data.data;
};

export const logout = async (): Promise<void> => {
  await api.post(AUTH_ENDPOINTS.LOGOUT.ROUTE);
};

export const updateProfile = async (data: UpdateProfilePayload) => {
  const res = await api.put(AUTH_ENDPOINTS.UPDATE_PROFILE.ROUTE, data);
  return res.data.data;
};
