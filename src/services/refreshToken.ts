import axiosInstance from "./axios";

let isRefreshing = false;

let failedQueue: Array<{
  resolve: () => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error?: unknown) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });

  failedQueue = [];
};

export const refreshAccessToken = async () => {
  if (isRefreshing) {
    return new Promise<void>((resolve, reject) => {
      failedQueue.push({
        resolve,
        reject,
      });
    });
  }

  isRefreshing = true;

  try {
    await axiosInstance.post("/users/refresh-token");

    processQueue();

    return true;
  } catch (error) {
    processQueue(error);

    throw error;
  } finally {
    isRefreshing = false;
  }
};