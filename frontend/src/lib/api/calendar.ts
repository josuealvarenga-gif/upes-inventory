import { apiClient } from '@/lib/api/client';
import type { CalendarEvent, CalendarEventType } from '@/types';

export interface CalendarFilters {
  date_from: string;
  date_to: string;
  types?: CalendarEventType[];
}

export const calendarApi = {
  async list(params: CalendarFilters): Promise<CalendarEvent[]> {
    const { date_from, date_to, types } = params;
    const { data } = await apiClient.get<{ data: CalendarEvent[] }>('/calendar', {
      params: { date_from, date_to, types },
      paramsSerializer: {
        indexes: null,
      },
    });

    return data.data;
  },
};
