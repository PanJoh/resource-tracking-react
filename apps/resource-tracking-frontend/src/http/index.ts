import { Axios, create as createAxios } from "axios";
import { createContext } from "react";

console.log(import.meta.env);

const httpClient = createAxios({
    baseURL: import.meta.env.VITE_BACKEND_URL,
});

httpClient.interceptors.request.use(request => {
    const authToken = localStorage.getItem('auth-token');
    if (authToken) {
        request.headers.Authorization = `Bearer ${authToken}`;
    }
    return request;
});

export const HttpClientContext = createContext<Axios>(httpClient)
export const HttpClientProvider = HttpClientContext.Provider;

export { httpClient };