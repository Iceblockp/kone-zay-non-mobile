import axios from 'axios';
import type { 
  BaseProduct, 
  ProductVariant, 
  PriceReport, 
  Statistics, 
  ApiResponse, 
  InfiniteApiResponse 
} from '@/types/api';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Base Products API
export const baseProductsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }): Promise<InfiniteApiResponse<BaseProduct>> => {
    const response = await api.get('/base-products', { params });
    return response.data;
  },

  getById: async (id: string): Promise<BaseProduct> => {
    const response = await api.get(`/base-products/${id}`);
    return response.data;
  },

  create: async (data: Partial<BaseProduct>): Promise<BaseProduct> => {
    const response = await api.post('/base-products', data);
    return response.data;
  },

  update: async (id: string, data: Partial<BaseProduct>): Promise<BaseProduct> => {
    const response = await api.put(`/base-products/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/base-products/${id}`);
  },
};

// Product Variants API
export const variantsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    baseProductId?: string;
    barcode?: string;
  }): Promise<InfiniteApiResponse<ProductVariant>> => {
    const response = await api.get('/variants', { params });
    return response.data;
  },

  getById: async (id: string): Promise<ProductVariant> => {
    const response = await api.get(`/variants/${id}`);
    return response.data;
  },

  create: async (data: Partial<ProductVariant>): Promise<ProductVariant> => {
    const response = await api.post('/variants', data);
    return response.data;
  },

  update: async (id: string, data: Partial<ProductVariant>): Promise<ProductVariant> => {
    const response = await api.put(`/variants/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/variants/${id}`);
  },
};

// Price Reports API
export const priceReportsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    variantId?: string;
    location?: string;
    minPrice?: number;
    maxPrice?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<InfiniteApiResponse<PriceReport>> => {
    const response = await api.get('/price-reports', { params });
    return response.data;
  },

  getById: async (id: string): Promise<PriceReport> => {
    const response = await api.get(`/price-reports/${id}`);
    return response.data;
  },

  create: async (data: Partial<PriceReport>): Promise<PriceReport> => {
    const response = await api.post('/price-reports', data);
    return response.data;
  },

  update: async (id: string, data: Partial<PriceReport>): Promise<PriceReport> => {
    const response = await api.put(`/price-reports/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/price-reports/${id}`);
  },

  getLatest: async (params?: {
    variantIds?: string[];
    baseProductId?: string;
  }): Promise<ApiResponse<PriceReport[]>> => {
    const response = await api.get('/price-reports/latest', { params });
    return response.data;
  },
};

// Statistics API
export const statisticsApi = {
  get: async (): Promise<Statistics> => {
    const response = await api.get('/statistics');
    return response.data;
  },
};

export default api;