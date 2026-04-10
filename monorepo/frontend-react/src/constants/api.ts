/**
 * Paths relative to `config.apiBaseUrl` (includes `/api/v1`).
 */
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  USERS: '/users',
  USER_BY_ID: (userId: string | number) => `/users/${userId}`,
  SITES: '/sites',
  MASTERS_STAFF: '/masters/staff',
  MASTERS_ITEMS: '/masters/items',
  PDF_DAILY: '/pdf/daily-report',
} as const;
