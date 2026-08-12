import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { extractAndStoreAccessToken } from "@/lib/utils";
import { rememberPostLoginRedirect } from "@/lib/post-login-redirect";
import { useAuthStore } from "@/stores/auth.store";
import { AUTH_ENDPOINTS } from "@/services/auth/auth.endpoint";

// ✅ Extend Axios config to support _retry
declare module "axios" {
  export interface AxiosRequestConfig {
    _retry?: boolean;
  }
}

// Normalize baseURL
export const baseURL = import.meta.env.VITE_BASE_URL?.replace(
  /\/+$/,
  "",
) as string;

// Create Axios instance
const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Refresh state
let isRefreshing = false;

// Queue now stores BOTH resolve and reject
let refreshSubscribers: {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}[] = [];

// Add to queue
const subscribeTokenRefresh = (
  resolve: (token: string) => void,
  reject: (error: unknown) => void,
) => {
  refreshSubscribers.push({ resolve, reject });
};

// Resolve all queued requests
const onRefreshed = (token: string) => {
  refreshSubscribers.forEach(({ resolve }) => resolve(token));
  refreshSubscribers = [];
};

// Reject all queued requests (IMPORTANT FIX)
const onRefreshFailed = (error: unknown) => {
  refreshSubscribers.forEach(({ reject }) => reject(error));
  refreshSubscribers = [];
};

// --------------------
// REQUEST INTERCEPTOR
// --------------------
api.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// --------------------
// RESPONSE INTERCEPTOR
// --------------------
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig;

    // ✅ Handle network errors separately
    if (!error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;

    const isAuthRoute =
      originalRequest?.url === AUTH_ENDPOINTS.LOGIN.ROUTE ||
      originalRequest?.url === AUTH_ENDPOINTS.FETCH_REFRESH_TOKEN.ROUTE;

    // Only handle 401 for non-auth routes
    if (status === 401 && !originalRequest._retry && !isAuthRoute) {
      // If already refreshing → queue request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh(
            (token) => {
              if (!originalRequest.headers) {
                originalRequest.headers = {};
              }

              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            (err) => reject(err),
          );
        });
      }

      // Start refresh process
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // 🔥 Use raw axios (no interceptors)
        const response = await axios.get(
          `${baseURL}${AUTH_ENDPOINTS.FETCH_REFRESH_TOKEN.ROUTE}`,
          { withCredentials: true },
        );

        const newAccessToken = extractAndStoreAccessToken(response) as string;

        // Update global defaults
        api.defaults.headers.common["Authorization"] =
          `Bearer ${newAccessToken}`;

        // Resolve queued requests
        onRefreshed(newAccessToken);

        // Retry original request
        if (!originalRequest.headers) {
          originalRequest.headers = {};
        }

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);

        // Reject queued requests (IMPORTANT)
        onRefreshFailed(refreshError);

        // Read the current route BEFORE clearAuth(): clearing the store makes
        // the dashboard guard redirect client-side, which rewrites the URL out
        // from under us before the lines below run.
        const returnTo = `${window.location.pathname}${window.location.search}`;
        const alreadyOnAuthRoute = window.location.pathname.startsWith("/auth");

        // Call your new store function directly
        useAuthStore.getState().clearAuth();

        // Clear auth state (don’t nuke everything)
        // resetStores(["auth"]);
        // clearAuthStorage();

        // clearAuth() drops any stored redirect, so remember it afterwards.
        rememberPostLoginRedirect(returnTo);

        // Redirect to login. Skipped when we're already under /auth — reloading
        // sign-in onto itself achieves nothing and used to leave the page blank.
        if (!alreadyOnAuthRoute) {
          window.location.replace("/auth/sign-in");
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
