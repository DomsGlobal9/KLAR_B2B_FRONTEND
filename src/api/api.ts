import axios from "axios";
import { setupInterceptors } from "./interceptors";

const API = axios.create({
  baseURL: "http://localhost:4765",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "apikey": "312879d86166f2-27d9-4b96-ae2b-292a8d0108f8"
  },
});

// Attach interceptors
setupInterceptors(API);

export default API;
