import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { AUTH_ENDPOINTS } from "./auth.endpoint";
import { login, logout, updateProfile } from "./auth.api";
import type {
  LoginPayload,
  LoginResponse,
  UpdateProfilePayload,
  User,
} from "./auth.type";
import type { ApiError } from "@/types/global.type";

export const useLogin = (
  options?: Omit<
    UseMutationOptions<LoginResponse, ApiError, LoginPayload>,
    "mutationFn" | "mutationKey"
  >,
) => {
  return useMutation({
    mutationKey: AUTH_ENDPOINTS.LOGIN.MUTATION_KEY,
    mutationFn: (data: LoginPayload) => login(data),
    ...options,
  });
};

export const useLogout = (
  options?: UseMutationOptions<void, ApiError, void>,
) => {
  return useMutation({
    mutationKey: AUTH_ENDPOINTS.LOGOUT.MUTATION_KEY,
    mutationFn: () => logout(),
    ...options,
  });
};

export const useUpdateProfile = (
  options?: UseMutationOptions<User, ApiError, UpdateProfilePayload>,
) => {
  return useMutation({
    mutationKey: AUTH_ENDPOINTS.UPDATE_PROFILE.MUTATION_KEY,
    mutationFn: (data: UpdateProfilePayload) => updateProfile(data),
    ...options,
  });
};
