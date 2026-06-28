import client from './client';

export interface Dataset {
  id: string;
  name: string;
  source_website: string;
  product_url: string;
  status: string;
  review_count: number;
  duration_seconds?: number;
  health_score?: number;
  quality_metrics?: any;
  created_at: string;
  version: number;
}

export const datasetsApi = {
  startScraping: async (url: string): Promise<{ dataset_id: string; message: string; version: number }> => {
    const response = await client.post(`/api/v1/scrape/start?url=${encodeURIComponent(url)}`);
    return response.data;
  },

  getDataset: async (id: string): Promise<Dataset> => {
    const response = await client.get(`/api/v1/datasets/${id}`);
    return response.data;
  },

  getDatasetReviews: async (id: string, page: number = 1, limit: number = 10): Promise<any> => {
    const response = await client.get(`/api/v1/datasets/${id}/reviews?page=${page}&limit=${limit}`);
    return response.data;
  },

  exportDataset: async (id: string, format: 'json' | 'csv' = 'csv'): Promise<Blob> => {
    const response = await client.get(`/api/v1/datasets/${id}/export?format=${format}`, {
      responseType: 'blob'
    });
    return response.data;
  },

  getAllDatasets: async (): Promise<Dataset[]> => {
    const response = await client.get('/api/v1/datasets/');
    return response.data;
  }
};
