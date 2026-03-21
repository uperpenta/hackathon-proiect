import { apiGet, apiPost, apiRequest } from '../lib/api-client';

export interface ApiCourt {
  id: number;
  clubId: number;
  indoor: boolean;
}

export interface ApiPricingRule {
  id: number;
  clubId: number;
  dayOfTheWeek: number;
  startHour: number;
  endHour: number;
  pricePerHour: string;
}

export interface ApiClub {
  id: number;
  ownerId: string;
  name: string;
  city: string;
  address: string;
  description?: string;
  latitude?: string;
  longitude?: string;
  basePricePerHour: string;
  courts?: ApiCourt[];
  pricingRules?: ApiPricingRule[];
}

export interface PublicClub {
  id: number;
  name: string;
  city: string;
  latitude?: string;
  longitude?: string;
}

export interface CreateClubInput {
  name: string;
  city: string;
  address: string;
  description?: string;
  latitude?: string;
  longitude?: string;
  basePricePerHour: string;
}

export const getAdminClubs = (): Promise<ApiClub[]> =>
  apiGet('/admin/clubs');

export const createClub = (input: CreateClubInput): Promise<ApiClub> =>
  apiPost('/admin/clubs', input);

export const getPublicClubs = (): Promise<PublicClub[]> =>
  apiGet('/clubs/map');

export const getPublicClub = (clubId: string): Promise<ApiClub> =>
  apiGet(`/clubs/${clubId}`);

export const getClubCourts = (clubId: string): Promise<ApiCourt[]> =>
  apiGet(`/clubs/${clubId}/courts`);

export interface CreatePricingRuleInput {
  dayOfTheWeek: number;
  startHour: number;
  endHour: number;
  pricePerHour: string;
}

export const getPricingRules = (clubId: number): Promise<ApiPricingRule[]> =>
  apiGet(`/admin/clubs/${clubId}/pricing-rules`);

export const createPricingRule = (clubId: number, input: CreatePricingRuleInput): Promise<ApiPricingRule> =>
  apiPost(`/admin/clubs/${clubId}/pricing-rules`, input);

export const deletePricingRule = (clubId: number, ruleId: number): Promise<void> =>
  apiRequest(`/admin/clubs/${clubId}/pricing-rules/${ruleId}`, { method: 'DELETE' });
