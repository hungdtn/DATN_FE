// API Base URL
export const API_BASE_URL = 'http://localhost:8080'

// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  SEND_OTP: '/api/auth/send-otp',
  VERIFY_OTP: '/api/auth/verify-otp'
}

// User endpoints
export const USER_ENDPOINTS = {
  GET_ALL: '/api/user/all',
  GET_BY_ID: '/api/user',
  ADD: '/api/user/add',
  UPDATE: '/api/user',
  DELETE: '/api/user'
}

// Movie endpoints
export const MOVIE_ENDPOINTS = {
  GET_ALL: '/api/phim',
  GET_BY_ID: '/api/phim',
  ADD: '/api/phim/add',
  UPDATE: '/api/phim',
  DELETE: '/api/phim'
}

// Room endpoints
export const ROOM_ENDPOINTS = {
  GET_ALL: '/api/room/all',
  GET_BY_ID: '/api/room',
  ADD: '/api/room/add',
  UPDATE: '/api/room',
  DELETE: '/api/room'
}

// Branch endpoints
export const BRANCH_ENDPOINTS = {
  GET_ALL: '/api/branch/all',
  GET_BY_ID: '/api/branch',
  ADD: '/api/branch/add',
  UPDATE: '/api/branch',
  DELETE: '/api/branch'
}

// Seat endpoints
export const SEAT_ENDPOINTS = {
  GET_ALL: '/api/seat/all',
  GET_BY_ID: '/api/seat',
  ADD: '/api/seat/add',
  UPDATE: '/api/seat',
  DELETE: '/api/seat'
}

// Schedule endpoints
export const SCHEDULE_ENDPOINTS = {
  GET_ALL: '/api/schedule/all',
  GET_BY_ID: '/api/schedule',
  ADD: '/api/schedule/add',
  UPDATE: '/api/schedule',
  DELETE: '/api/schedule'
}

// Bill endpoints
export const BILL_ENDPOINTS = {
  GET_ALL: '/api/bill/all',
  GET_BY_ID: '/api/bill',
  ADD: '/api/bill/add',
  UPDATE: '/api/bill',
  DELETE: '/api/bill'
}

// Invoice endpoints
export const INVOICE_ENDPOINTS = {
  GET_ALL: '/api/invoice/all',
  GET_BY_ID: '/api/invoice',
  ADD: '/api/invoice/add',
  UPDATE: '/api/invoice',
  DELETE: '/api/invoice'
}

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
}

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  STAFF: 'staff'
}

// User Management endpoints
export const USER_MANAGEMENT_ENDPOINTS = {
  // Soft delete
  SOFT_DELETE: '/api/user/soft-delete',
  RESTORE: '/api/user/restore',

  // Hard delete
  HARD_DELETE: '/api/user/hard-delete',

  // Anonymize
  ANONYMIZE: '/api/user/anonymize',

  // Lock/Unlock
  LOCK: '/api/user/lock',
  UNLOCK: '/api/user/unlock',

  // Audit logs
  AUDIT_LOGS: '/api/audit-logs',

  // Appeals
  APPEALS: '/api/user-appeals',
  REVIEW_APPEAL: '/api/user-appeals/review',

  // Permissions
  PERMISSIONS: '/api/user-permissions',
  GRANT_PERMISSION: '/api/user-permissions/grant',
  REVOKE_PERMISSION: '/api/user-permissions/revoke',

  // Bulk operations
  BULK_LOCK: '/api/user/bulk-lock',
  BULK_SOFT_DELETE: '/api/user/bulk-soft-delete',

  // Statistics
  USER_STATS: '/api/user/stats',
  DELETION_STATS: '/api/user/deletion-stats'
}

// User Permissions
export const USER_PERMISSIONS = {
  // User management
  USER_LOCK: 'user.lock',
  USER_UNLOCK: 'user.unlock',
  USER_SOFT_DELETE: 'user.soft_delete',
  USER_HARD_DELETE: 'user.hard_delete',
  USER_ANONYMIZE: 'user.anonymize',
  USER_MANAGE: 'user.manage',
  USER_BULK_OPERATIONS: 'user.bulk_operations',

  // Audit
  AUDIT_VIEW: 'audit.view',
  AUDIT_MANAGE: 'audit.manage',

  // Appeals
  APPEAL_REVIEW: 'appeal.review',
  APPEAL_MANAGE: 'appeal.manage',

  // Permissions
  PERMISSION_GRANT: 'permission.grant',
  PERMISSION_REVOKE: 'permission.revoke'
}

// Violation Reasons
export const VIOLATION_REASONS = [
  { value: 'PAYMENT_FRAUD', label: 'Gian lận thanh toán', severity: 'HIGH' },
  { value: 'SCALPING', label: 'Mua vé số lượng lớn để bán lại', severity: 'HIGH' },
  { value: 'CHARGEBACK_ABUSE', label: 'Lạm dụng hoàn tiền', severity: 'HIGH' },
  { value: 'SPAM_HARASSMENT', label: 'Spam/quấy rối', severity: 'MEDIUM' },
  { value: 'MULTIPLE_ACCOUNTS', label: 'Sử dụng nhiều tài khoản', severity: 'MEDIUM' },
  { value: 'ILLEGAL_CONTENT', label: 'Nội dung vi phạm pháp luật', severity: 'CRITICAL' },
  { value: 'FAKE_INFORMATION', label: 'Thông tin giả', severity: 'MEDIUM' },
  { value: 'TERMS_VIOLATION', label: 'Vi phạm điều khoản sử dụng', severity: 'LOW' },
  { value: 'OTHER', label: 'Lý do khác', severity: 'LOW' }
]

// User Status
export const USER_STATUS = {
  ACTIVE: 'HOAT_DONG',
  LOCKED: 'KHONG_HOAT_DONG',
  SOFT_DELETED: 'SOFT_DELETED',
  ANONYMIZED: 'ANONYMIZED'
}

// Action Types
export const ACTION_TYPES = {
  LOCK: 'LOCK',
  UNLOCK: 'UNLOCK',
  SOFT_DELETE: 'SOFT_DELETE',
  HARD_DELETE: 'HARD_DELETE',
  RESTORE: 'RESTORE',
  ANONYMIZE: 'ANONYMIZE',
  BULK_LOCK: 'BULK_LOCK',
  BULK_SOFT_DELETE: 'BULK_SOFT_DELETE',
  GRANT_PERMISSION: 'GRANT_PERMISSION',
  REVOKE_PERMISSION: 'REVOKE_PERMISSION',
  REVIEW_APPEAL: 'REVIEW_APPEAL'
} 