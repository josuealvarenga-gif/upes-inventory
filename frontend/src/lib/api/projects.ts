import { createCrudApi } from '@/lib/api/resource';
import type { Project } from '@/types';

export interface ProjectPayload {
  name: string;
  client_id?: string | null;
  zone?: string | null;
  start_date?: string | null;
  status?: string;
}

export const projectsApi = createCrudApi<Project, ProjectPayload>('/projects');
