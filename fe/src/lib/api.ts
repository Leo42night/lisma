// import axios from "axios";
import { BACKEND_URL } from "../constants";
// import { useAuthStore } from "../stores/authStore";

// export const api = axios.create({ baseURL: BACKEND_URL });

// api.interceptors.request.use((config) => {
//     const token = useAuthStore.getState().token;
//     if (token) config.headers.Authorization = `Bearer ${token}`;
//     return config;
// });

// api.interceptors.response.use(
//     (r) => r,
//     (err) => {
//         if (err.response?.status === 401) {
//             useAuthStore.getState().clear(); // token expired, paksa login ulang
//         }
//         return Promise.reject(err);
//     }
// );
import { treaty } from "@elysiajs/eden";
import type { App } from "be";

// Gunakan BACKEND_URL (tanpa /articles), karena prefix /articles sudah ada di App
export const api = treaty<App>(BACKEND_URL, {
    fetch: {
        credentials: "include",
    },
});