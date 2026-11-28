import axios from "axios";
import { appConfig } from "../config";

const axiosInstance = axios.create({
  baseURL: appConfig.apiUrl,

  withCredentials: true,

  timeout: 30000,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export default axiosInstance;