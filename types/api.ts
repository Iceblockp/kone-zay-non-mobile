export interface BaseProduct {
  id: string;
  name: string;
  category: string;
  createdBy: string;
  createdAt: string;
  imageUrl?: string;
  variants: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  baseProductId: string;
  variantName: string;
  unit: string;
  sizeValue?: number;
  barcode?: string;
  imageUrl?: string;
  createdBy: string;
  baseProduct?: BaseProduct;
  latestPriceReport?: PriceReport;
  priceReports?: PriceReport[];
}

export interface PriceReport {
  id: string;
  variantId: string;
  price: number;
  location: string;
  reportedBy: string;
  reportedAt: string;
  note?: string;
  variant?: ProductVariant;
}

export interface Statistics {
  baseProductCount: number;
  variantCount: number;
  priceReportCount: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
}

export interface InfiniteApiResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
}