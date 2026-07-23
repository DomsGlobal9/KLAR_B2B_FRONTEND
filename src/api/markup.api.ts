import API from './api';

export interface MarkupServiceItem {
  serviceType: string;
  percentageMarkup: number;
  fixedMarkup: number;
}

export interface MarkupResponse {
  success: boolean;
  data: MarkupServiceItem[];
}

export const getMyMarkups = (serviceType?: string) => {
  return API.get<MarkupResponse>(
    `/user/markup/my-markup${serviceType ? `?serviceType=${serviceType}` : ''}`,
  );
};

/* =========================
   KLAR MASTER — platform & B2C markup configuration

   These endpoints are gated server-side by requireMaster (MASTER role AND an
   env allowlist). The UI hides them from non-masters for tidiness only; the
   403 is the real boundary, so never treat a hidden control as a permission.
========================= */

export type MarkupScope = 'PLATFORM' | 'B2C';
export type MarkupValueType = 'FIXED' | 'PERCENTAGE';

export interface MarkupConfigItem {
  _id?: string;
  scope: MarkupScope;
  serviceType: string;
  region: string;
  type: MarkupValueType;
  value: number;
  enabled: boolean;
  updatedAt?: string;
}

export interface MarkupConfigListResponse {
  success: boolean;
  data: MarkupConfigItem[];
}

export interface UpsertMarkupConfigPayload {
  scope: MarkupScope;
  serviceType: string;
  region: string;
  type: MarkupValueType;
  value: number;
  enabled: boolean;
}

/** MASTER only. 403 for every other login. */
export const getMarkupConfig = () => {
  return API.get<MarkupConfigListResponse>('/user/markup/config');
};

/** MASTER only. 403 for every other login. */
export const upsertMarkupConfig = (payload: UpsertMarkupConfigPayload) => {
  return API.put<{ success: boolean; data: MarkupConfigItem }>(
    '/user/markup/config',
    payload,
  );
};

export const deleteMarkupConfig = (scope: string, serviceType: string, region?: string) => {
  const queryParams = new URLSearchParams({ scope, serviceType });
  if (region) queryParams.append('region', region);
  return API.delete<{ success: boolean }>(
    `/user/markup/config?${queryParams.toString()}`
  );
};
