import { apiClient } from '@/lib/api/client';
import type { AuthResponse, PermissionMatrix, User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);

    return data;
  },

  async me(): Promise<{ user: User; permissions: PermissionMatrix }> {
    const { data } = await apiClient.get<{ data: User; permissions: PermissionMatrix }>('/auth/me');

    return { user: data.data, permissions: data.permissions };
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });

    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload);

    return data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/auth/change-password', payload);

    return data;
  },
};
