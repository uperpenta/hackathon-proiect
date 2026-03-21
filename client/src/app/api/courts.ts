import { apiPost } from '../lib/api-client';
import type { ApiCourt } from './clubs';

export interface CreateCourtInput {
  indoor: boolean;
}

export const createCourt = (clubId: number, input: CreateCourtInput): Promise<ApiCourt> =>
  apiPost(`/admin/clubs/${clubId}/courts`, input);
