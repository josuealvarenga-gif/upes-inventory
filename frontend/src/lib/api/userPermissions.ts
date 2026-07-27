import { apiClient } from '@/lib/api/client';
import type { PermissionMatrix, Role } from '@/types';

export interface UserPermissionsResponse {
  user_id: string;
  role: Role;
  permissions: PermissionMatrix;
}

export const userPermissionsApi = {
  async get(userId: string): Promise<UserPermissionsResponse> {
    const { data } = await apiClient.get<UserPermissionsResponse>(`/users/${userId}/permissions`);

    return data;
  },

  async update(userId: string, permissions: PermissionMatrix): Promise<UserPermissionsResponse> {
    const { data } = await apiClient.put<UserPermissionsResponse>(`/users/${userId}/permissions`, { permissions });

    return data;
  },
};
