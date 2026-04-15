"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.APIClientFactory = exports.BaseAPIClient = void 0;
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
        // Add response interceptor for error handling
        this.client.interceptors.response.use((response) => response, (error) => {
            console.error('API Error:', error.response?.data || error.message);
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
class APIClientFactory {
    constructor(weatherAPIKey, destinationAPIKey) {
        this.weatherAPIKey = weatherAPIKey;
        this.destinationAPIKey = destinationAPIKey;
    }
    createWeatherClient() {
        // Assuming a weather API base URL, replace with actual
        return new BaseAPIClient('https://api.weatherapi.com/v1', this.weatherAPIKey);
    }
    createDestinationClient() {
        // Assuming a destination API base URL, replace with actual
        return new BaseAPIClient('https://api.destinationapi.com/v1', this.destinationAPIKey);
    }
}
exports.APIClientFactory = APIClientFactory;
