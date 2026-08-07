const localApiUrl = "http://localhost:5001/api";
const localSocketUrl = "http://localhost:5001";

export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? localApiUrl : "");

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? localSocketUrl : window.location.origin);
