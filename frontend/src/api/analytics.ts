import client from './client';

export interface AnalyticsSummary {
  avg_rating: number;
  total_reviews: number;
  verified_count: number;
}

export interface RatingDistribution {
  name: string;
  value: number;
}

export interface TimelineData {
  date: string;
  reviews: number;
  rating: number;
}

export interface WordFrequency {
  word: string;
  count: number;
}

export const analyticsApi = {
  getSummary: async (datasetId: string): Promise<AnalyticsSummary> => {
    const response = await client.get(`/api/v1/analytics/${datasetId}/summary`);
    return response.data;
  },

  getRatingDistribution: async (datasetId: string): Promise<RatingDistribution[]> => {
    const response = await client.get(`/api/v1/analytics/${datasetId}/rating-distribution`);
    return response.data;
  },

  getTimeline: async (datasetId: string): Promise<TimelineData[]> => {
    const response = await client.get(`/api/v1/analytics/${datasetId}/timeline`);
    return response.data;
  },

  getWordFrequency: async (datasetId: string): Promise<WordFrequency[]> => {
    const response = await client.get(`/api/v1/analytics/${datasetId}/words`);
    return response.data;
  }
};
