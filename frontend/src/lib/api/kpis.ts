import { apiClient } from '@/lib/api/client';

export interface KpiSummary {
  total_inventory_value: number;
  overall_rotation: number | null;
  consumption_by_crew: { crew: string; total_quantity: number }[];
  most_used_materials: { item: string; total_quantity: number }[];
  physical_count_compliance: {
    total_completed: number;
    with_differences: number;
    without_differences: number;
    compliance_rate: number | null;
  };
}

export const kpisApi = {
  async summary(): Promise<KpiSummary> {
    const { data } = await apiClient.get<KpiSummary>('/kpis');

    return data;
  },
};
