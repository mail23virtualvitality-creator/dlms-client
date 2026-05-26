// src/api/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000", // your Node.js backend
//   headers: {
//     "Content-Type": "application/json",
//   },
});

export default api;
