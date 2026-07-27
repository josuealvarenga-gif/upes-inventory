import { apiClient } from '@/lib/api/client';
import type { PermissionMatrix, Role } from '@/types';

export interface RolePermissionsResponse {
  role: Role;
  permissions: PermissionMatrix;
}

export const rolePermissionsApi = {
  async get(role: Role): Promise<RolePermissionsResponse> {
    const { data } = await apiClient.get<RolePermissionsResponse>(`/roles/${role}/permissions`);

    return data;
  },

  async update(role: Role, permissions: PermissionMatrix): Promise<RolePermissionsResponse> {
    const { data } = await apiClient.put<RolePermissionsResponse>(`/roles/${role}/permissions`, { permissions });

    return data;
  },
};
