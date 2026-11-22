import { create as createAxios } from "axios";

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

export { httpClient };