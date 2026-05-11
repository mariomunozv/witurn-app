import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { CONFIG } from '@/constants/Config';
import { clearAuthStateFromUnauthorized } from '@/services/auth/state';
import { useAuthStore } from '@/stores/authStore';

const API_URL = `${CONFIG.API_BASE_URL}`;

let hasConfiguredGlobalAxios401Handler = false;

function attachUnauthorizedInterceptor(client: AxiosInstance, source: string) {
    client.interceptors.response.use(
        (response) => response,
        async (error) => {
            const status = error?.response?.status;

            if (status === 401) {
                await clearAuthStateFromUnauthorized(source);
            }

            return Promise.reject(error);
        }
    );
}

export function configureAxiosAuthInterceptor() {
    if (hasConfiguredGlobalAxios401Handler) {
        return;
    }

    hasConfiguredGlobalAxios401Handler = true;
    attachUnauthorizedInterceptor(axios, 'axios-default');
}

class RestClient {
    private client: AxiosInstance;

    constructor(baseURL: string) {
        this.client = axios.create({
            baseURL,
            url: 'api/',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.client.interceptors.request.use(
            (config) => {
                const token = useAuthStore.getState().token;
                if (token) {
                    config.headers = config.headers || {};
                    (config.headers as any)['Authorization'] = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error)
            }
        );

        attachUnauthorizedInterceptor(this.client, 'rest-client');
    }

    get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.get<T>('api'+url, config);
    }

    post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.post<T>('api'+url, data, config);
    }

    put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.put<T>('api'+url, data, config);
    }

    delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.delete<T>('api'+url, config);
    }
    patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.patch<T>('api'+url, data, config);
    }

}

export const restClient = new RestClient(API_URL);
