/**
 * Every API path lives here. These are ASSUMED routes: change them to match the
 * real backend. The mock server reads the same constants.
 */
export const ENDPOINTS = {
  auth: {
    login: 'api/auth/login',
    refresh: 'api/auth/refresh',
    logout: 'api/auth/logout',
    forgotPassword: 'api/auth/forgot-password',
    changePassword: 'api/auth/change-password',
  },
  me: 'api/me',
  employment: 'api/me/employment',
  dashboard: 'api/dashboard',
  leave: {
    list: 'api/leaves',
    balance: 'api/leaves/balance',
    cancel: (id: string) => `api/leaves/${id}/cancel`,
  },
  expenses: { list: 'api/expenses' },
  approvals: {
    list: 'api/approvals',
    decide: (id: string) => `api/approvals/${id}/decision`,
  },
  payslips: { list: 'api/payslips', detail: (id: string) => `api/payslips/${id}` },
  holidays: 'api/holidays',
  celebrations: { list: 'api/celebrations', wish: (id: string) => `api/celebrations/${id}/wish` },
  employees: { list: 'api/employees', status: (id: string) => `api/employees/${id}/status` },
  team: 'api/team/availability',
  attendance: { today: 'api/attendance/today', history: 'api/attendance', punch: 'api/attendance/punch' },
  notifications: { list: 'api/notifications', readAll: 'api/notifications/read-all' },
  announcements: 'api/announcements',
} as const;
