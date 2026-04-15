import axios, { AxiosInstance } from 'axios';

export class BaseAPIClient {
  protected client: AxiosInstance;

  constructor(baseURL: string, apiKey?: string) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'Authorization': `Bearer ${apiKey}` }),
      },
    });

    this.client.interceptors.request.use((config) => {
      console.log(`[HTTP] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
      console.log('[HTTP] body:', JSON.stringify(config.data));
      return config;
    });

    this.client.interceptors.response.use(
      (response) => {
        console.log(`[HTTP] ${response.status} ←`, JSON.stringify(response.data).slice(0, 300));
        return response;
      },
      (error) => {
        console.error('[HTTP] error:', error.response?.status, error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  protected async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get(url, { params });
    return response.data;
  }

  protected async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post(url, data);
    return response.data;
  }

  protected async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put(url, data);
    return response.data;
  }

  protected async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete(url);
    return response.data;
  }
}