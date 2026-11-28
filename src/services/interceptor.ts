import axiosInstance from "./axios";
import { refreshAccessToken } from "./refreshToken";
import { useAuthStore } from "@shared/store/authStore";

axiosInstance.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await refreshAccessToken();

        return axiosInstance(originalRequest);
      } catch (err) {
        useAuthStore.getState().logout();

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;