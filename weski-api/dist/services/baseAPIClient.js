"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseAPIClient = void 0;
const axios_1 = __importDefault(require("axios"));
class BaseAPIClient {
    constructor(baseURL, apiKey) {
        this.client = axios_1.default.create({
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
        this.client.interceptors.response.use((response) => {
            console.log(`[HTTP] ${response.status} ←`, JSON.stringify(response.data).slice(0, 300));
            return response;
        }, (error) => {
            console.error('[HTTP] error:', error.response?.status, error.response?.data || error.message);
            return Promise.reject(error);
        });
    }
    async get(url, params) {
        const response = await this.client.get(url, { params });
        return response.data;
    }
    async post(url, data) {
        const response = await this.client.post(url, data);
        return response.data;
    }
    async put(url, data) {
        const response = await this.client.put(url, data);
        return response.data;
    }
    async delete(url) {
        const response = await this.client.delete(url);
        return response.data;
    }
}
exports.BaseAPIClient = BaseAPIClient;
