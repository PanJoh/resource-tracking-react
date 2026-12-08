import { Axios, create as createAxios } from "axios";
import { createContext } from "react";

const httpClient = createAxios({
    baseURL: 'http://localhost:3000/api',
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