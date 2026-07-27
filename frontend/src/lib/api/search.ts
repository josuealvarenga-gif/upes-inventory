import { apiClient } from '@/lib/api/client';

export interface SearchResultGroup {
  id: string;
  label: string;
  url: string;
}

export interface GlobalSearchResults {
  items: SearchResultGroup[];
  serials: SearchResultGroup[];
  clients: SearchResultGroup[];
  projects: SearchResultGroup[];
}

export const searchApi = {
  async query(q: string): Promise<GlobalSearchResults> {
    const { data } = await apiClient.get<GlobalSearchResults>('/search', { params: { q } });

    return data;
  },
};
