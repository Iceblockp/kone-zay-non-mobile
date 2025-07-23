import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { baseProductsApi, variantsApi, priceReportsApi, statisticsApi } from '@/services/api';
import type { BaseProduct, ProductVariant, PriceReport } from '@/types/api';

// Query Keys
export const queryKeys = {
  baseProducts: ['baseProducts'] as const,
  baseProduct: (id: string) => ['baseProducts', id] as const,
  variants: ['variants'] as const,
  variant: (id: string) => ['variants', id] as const,
  priceReports: ['priceReports'] as const,
  priceReport: (id: string) => ['priceReports', id] as const,
  statistics: ['statistics'] as const,
  latestPriceReports: ['latestPriceReports'] as const,
};

// Base Products Hooks
export const useBaseProducts = (params?: {
  search?: string;
  category?: string;
}) => {
  return useInfiniteQuery({
    queryKey: [...queryKeys.baseProducts, params],
    queryFn: ({ pageParam = 1 }) =>
      baseProductsApi.getAll({ page: pageParam, limit: 10, ...params }),
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.pageCount) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

export const useBaseProduct = (id: string) => {
  return useQuery({
    queryKey: queryKeys.baseProduct(id),
    queryFn: () => baseProductsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateBaseProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: baseProductsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

export const useUpdateBaseProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BaseProduct> }) =>
      baseProductsApi.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProduct(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
    },
  });
};

export const useDeleteBaseProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: baseProductsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

// Variants Hooks
export const useVariants = (params?: {
  search?: string;
  baseProductId?: string;
  barcode?: string;
}) => {
  return useInfiniteQuery({
    queryKey: [...queryKeys.variants, params],
    queryFn: ({ pageParam = 1 }) =>
      variantsApi.getAll({ page: pageParam, limit: 10, ...params }),
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.pageCount) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

export const useVariant = (id: string) => {
  return useQuery({
    queryKey: queryKeys.variant(id),
    queryFn: () => variantsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: variantsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

export const useUpdateVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductVariant> }) =>
      variantsApi.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.variant(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
    },
  });
};

export const useDeleteVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: variantsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

// Price Reports Hooks
export const usePriceReports = (params?: {
  variantId?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  startDate?: string;
  endDate?: string;
}) => {
  return useInfiniteQuery({
    queryKey: [...queryKeys.priceReports, params],
    queryFn: ({ pageParam = 1 }) =>
      priceReportsApi.getAll({ page: pageParam, limit: 20, ...params }),
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.pageCount) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

export const usePriceReport = (id: string) => {
  return useQuery({
    queryKey: queryKeys.priceReport(id),
    queryFn: () => priceReportsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreatePriceReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: priceReportsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.priceReports });
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.latestPriceReports });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

export const useUpdatePriceReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PriceReport> }) =>
      priceReportsApi.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.priceReport(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.priceReports });
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.latestPriceReports });
    },
  });
};

export const useDeletePriceReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: priceReportsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.priceReports });
      queryClient.invalidateQueries({ queryKey: queryKeys.variants });
      queryClient.invalidateQueries({ queryKey: queryKeys.baseProducts });
      queryClient.invalidateQueries({ queryKey: queryKeys.latestPriceReports });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics });
    },
  });
};

export const useLatestPriceReports = (params?: {
  variantIds?: string[];
  baseProductId?: string;
}) => {
  return useQuery({
    queryKey: [...queryKeys.latestPriceReports, params],
    queryFn: () => priceReportsApi.getLatest(params),
    enabled: !!(params?.variantIds?.length || params?.baseProductId),
  });
};

// Statistics Hook
export const useStatistics = () => {
  return useQuery({
    queryKey: queryKeys.statistics,
    queryFn: statisticsApi.get,
  });
};