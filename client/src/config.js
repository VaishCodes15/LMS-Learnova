// Backend address. Set VITE_API_URL in client/.env when deploying
// (e.g. VITE_API_URL=https://api.learnova.com/api/v1)
export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
