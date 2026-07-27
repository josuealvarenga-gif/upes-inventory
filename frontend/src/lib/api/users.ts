import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { OperationalRole, Role, User } from '@/types';

export interface UserPayload {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  password_confirmation?: string;
  role: Role;
  operational_role?: OperationalRole | null;
  crew_id?: string | null;
}

export const usersApi = {
  ...createCrudApi<User, UserPayload>('/users'),

  async uploadPhoto(userId: string, file: File): Promise<User> {
    const form = new FormData();
    form.append('photo', file);

    const { data } = await apiClient.post<{ data: User }>(`/users/${userId}/photo`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data.data;
  },

  async removePhoto(userId: string): Promise<User> {
    const { data } = await apiClient.delete<{ data: User }>(`/users/${userId}/photo`);

    return data.data;
  },
};
