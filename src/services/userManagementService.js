import api from './api'
import { USER_MANAGEMENT_ENDPOINTS } from '../constants/api'
import {
    notifyAccountLocked,
    notifyAccountUnlocked,
    notifyAccountSoftDeleted,
    notifyAccountRestored,
    notifyAccountAnonymized
} from './notificationService'

/**
 * User Management Service - Advanced user management with soft/hard delete, audit logging
 */

// ==================== SOFT DELETE OPERATIONS ====================

/**
 * Soft delete user - marks as deleted but keeps data
 * @param {number} userId - ID of user to soft delete
 * @param {string} reason - Reason for deletion
 * @param {Object} metadata - Additional metadata
 */
export async function softDeleteUser(userId, reason, metadata = {}) {
    try {
        const response = await api.post(`${USER_MANAGEMENT_ENDPOINTS.SOFT_DELETE}/${userId}`, {
            reason,
            metadata: {
                ...metadata,
                timestamp: new Date().toISOString(),
                action: 'SOFT_DELETE'
            }
        })

        // Log action
        await logUserAction('SOFT_DELETE', userId, reason, metadata)

        // Send notification to user
        try {
            const userResponse = await api.get(`/api/user/${userId}`)
            if (userResponse.data) {
                await notifyAccountSoftDeleted(userResponse.data, reason)
            }
        } catch (notifyError) {
            console.warn('⚠️ Failed to send notification:', notifyError)
        }

        return response.data
    } catch (error) {
        console.error('❌ Soft delete user failed:', error)
        throw error
    }
}

/**
 * Restore soft deleted user
 * @param {number} userId - ID of user to restore
 * @param {string} reason - Reason for restoration
 */
export async function restoreUser(userId, reason) {
    try {
        const response = await api.post(`${USER_MANAGEMENT_ENDPOINTS.RESTORE}/${userId}`, {
            reason,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'RESTORE'
            }
        })

        await logUserAction('RESTORE', userId, reason)

        // Send notification to user
        try {
            const userResponse = await api.get(`/api/user/${userId}`)
            if (userResponse.data) {
                await notifyAccountRestored(userResponse.data, reason)
            }
        } catch (notifyError) {
            console.warn('⚠️ Failed to send notification:', notifyError)
        }

        return response.data
    } catch (error) {
        console.error('❌ Restore user failed:', error)
        throw error
    }
}

// ==================== HARD DELETE OPERATIONS ====================

/**
 * Hard delete user - permanently removes from database
 * @param {number} userId - ID of user to hard delete
 * @param {string} reason - Reason for deletion
 * @param {boolean} force - Force delete even if has related data
 */
export async function hardDeleteUser(userId, reason, force = false) {
    try {
        const response = await api.delete(`${USER_MANAGEMENT_ENDPOINTS.HARD_DELETE}/${userId}`, {
            data: {
                reason,
                force,
                metadata: {
                    timestamp: new Date().toISOString(),
                    action: 'HARD_DELETE'
                }
            }
        })

        await logUserAction('HARD_DELETE', userId, reason, { force })
        return response.data
    } catch (error) {
        console.error('❌ Hard delete user failed:', error)
        throw error
    }
}

// ==================== ANONYMIZATION ====================

/**
 * Anonymize user data while keeping transaction history
 * @param {number} userId - ID of user to anonymize
 * @param {string} reason - Reason for anonymization
 */
export async function anonymizeUser(userId, reason) {
    try {
        const response = await api.post(`${USER_MANAGEMENT_ENDPOINTS.ANONYMIZE}/${userId}`, {
            reason,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'ANONYMIZE'
            }
        })

        await logUserAction('ANONYMIZE', userId, reason)

        // Send notification to user
        try {
            const userResponse = await api.get(`/api/user/${userId}`)
            if (userResponse.data) {
                await notifyAccountAnonymized(userResponse.data, reason)
            }
        } catch (notifyError) {
            console.warn('⚠️ Failed to send notification:', notifyError)
        }

        return response.data
    } catch (error) {
        console.error('❌ Anonymize user failed:', error)
        throw error
    }
}

// ==================== USER STATUS MANAGEMENT ====================

/**
 * Lock user account
 * @param {number} userId - ID of user to lock
 * @param {string} reason - Reason for locking
 * @param {string} duration - Lock duration ('TEMPORARY', 'PERMANENT')
 */
export async function lockUser(userId, reason, duration = 'TEMPORARY') {
    try {
        const response = await api.post(`/api/user/${userId}/lock`, {
            reason,
            duration,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'LOCK'
            }
        })

        await logUserAction('LOCK', userId, reason, { duration })

        // Send notification to user
        try {
            const userResponse = await api.get(`/api/user/${userId}`)
            if (userResponse.data) {
                await notifyAccountLocked(userResponse.data, reason, duration)
            }
        } catch (notifyError) {
            console.warn('⚠️ Failed to send notification:', notifyError)
        }

        return response.data
    } catch (error) {
        console.error('❌ Lock user failed:', error)
        throw error
    }
}

/**
 * Unlock user account
 * @param {number} userId - ID of user to unlock
 * @param {string} reason - Reason for unlocking
 */
export async function unlockUser(userId, reason) {
    try {
        const response = await api.post(`/api/user/${userId}/unlock`, {
            reason,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'UNLOCK'
            }
        })

        await logUserAction('UNLOCK', userId, reason)

        // Send notification to user
        try {
            const userResponse = await api.get(`/api/user/${userId}`)
            if (userResponse.data) {
                await notifyAccountUnlocked(userResponse.data, reason)
            }
        } catch (notifyError) {
            console.warn('⚠️ Failed to send notification:', notifyError)
        }

        return response.data
    } catch (error) {
        console.error('❌ Unlock user failed:', error)
        throw error
    }
}

// ==================== BULK OPERATIONS ====================

/**
 * Bulk lock multiple users
 * @param {Array<number>} userIds - Array of user IDs
 * @param {string} reason - Reason for bulk locking
 */
export async function bulkLockUsers(userIds, reason) {
    try {
        const response = await api.post(USER_MANAGEMENT_ENDPOINTS.BULK_LOCK, {
            userIds,
            reason,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'BULK_LOCK',
                count: userIds.length
            }
        })

        await logUserAction('BULK_LOCK', null, reason, {
            userIds,
            count: userIds.length
        })

        return response.data
    } catch (error) {
        console.error('❌ Bulk lock users failed:', error)
        throw error
    }
}

/**
 * Bulk soft delete multiple users
 * @param {Array<number>} userIds - Array of user IDs
 * @param {string} reason - Reason for bulk deletion
 */
export async function bulkSoftDeleteUsers(userIds, reason) {
    try {
        const response = await api.post(USER_MANAGEMENT_ENDPOINTS.BULK_SOFT_DELETE, {
            userIds,
            reason,
            metadata: {
                timestamp: new Date().toISOString(),
                action: 'BULK_SOFT_DELETE',
                count: userIds.length
            }
        })

        await logUserAction('BULK_SOFT_DELETE', null, reason, {
            userIds,
            count: userIds.length
        })

        return response.data
    } catch (error) {
        console.error('❌ Bulk soft delete users failed:', error)
        throw error
    }
}

// ==================== AUDIT LOGGING ====================

/**
 * Log user action for audit trail
 * @param {string} action - Action performed
 * @param {number|null} targetUserId - Target user ID (null for bulk operations)
 * @param {string} reason - Reason for action
 * @param {Object} metadata - Additional metadata
 */
export async function logUserAction(action, targetUserId, reason, metadata = {}) {
    try {
        await api.post(USER_MANAGEMENT_ENDPOINTS.AUDIT_LOGS, {
            action,
            targetUserId,
            reason,
            metadata: {
                ...metadata,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                url: window.location.href
            }
        })
    } catch (error) {
        console.error('❌ Log user action failed:', error)
        // Don't throw error for logging failures
    }
}

/**
 * Get audit logs with filtering
 * @param {Object} filters - Filter options
 */
export async function getAuditLogs(filters = {}) {
    try {
        const response = await api.get(USER_MANAGEMENT_ENDPOINTS.AUDIT_LOGS, {
            params: {
                page: filters.page || 1,
                limit: filters.limit || 50,
                action: filters.action,
                adminId: filters.adminId,
                targetUserId: filters.targetUserId,
                startDate: filters.startDate,
                endDate: filters.endDate,
                ...filters
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Get audit logs failed:', error)
        throw error
    }
}

// ==================== USER APPEALS ====================

/**
 * Submit user appeal
 * @param {number} userId - ID of user submitting appeal
 * @param {string} appealType - Type of appeal ('UNLOCK', 'RESTORE')
 * @param {string} reason - Reason for appeal
 */
export async function submitAppeal(userId, appealType, reason) {
    try {
        const response = await api.post(USER_MANAGEMENT_ENDPOINTS.APPEALS, {
            userId,
            appealType,
            reason,
            metadata: {
                timestamp: new Date().toISOString()
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Submit appeal failed:', error)
        throw error
    }
}

/**
 * Review user appeal
 * @param {number} appealId - ID of appeal to review
 * @param {string} decision - Decision ('APPROVED', 'REJECTED')
 * @param {string} reason - Reason for decision
 */
export async function reviewAppeal(appealId, decision, reason) {
    try {
        const response = await api.post(`${USER_MANAGEMENT_ENDPOINTS.REVIEW_APPEAL}/${appealId}`, {
            decision,
            reason,
            metadata: {
                timestamp: new Date().toISOString()
            }
        })

        await logUserAction('REVIEW_APPEAL', null, reason, {
            appealId,
            decision
        })

        return response.data
    } catch (error) {
        console.error('❌ Review appeal failed:', error)
        throw error
    }
}

/**
 * Get user appeals
 * @param {Object} filters - Filter options
 */
export async function getUserAppeals(filters = {}) {
    try {
        const response = await api.get(USER_MANAGEMENT_ENDPOINTS.APPEALS, {
            params: {
                page: filters.page || 1,
                limit: filters.limit || 50,
                status: filters.status,
                appealType: filters.appealType,
                userId: filters.userId,
                ...filters
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Get user appeals failed:', error)
        throw error
    }
}

// ==================== PERMISSIONS MANAGEMENT ====================

/**
 * Grant permission to user
 * @param {number} userId - ID of user to grant permission
 * @param {string} permission - Permission to grant
 */
export async function grantPermission(userId, permission) {
    try {
        const response = await api.post(USER_MANAGEMENT_ENDPOINTS.GRANT_PERMISSION, {
            userId,
            permission,
            metadata: {
                timestamp: new Date().toISOString()
            }
        })

        await logUserAction('GRANT_PERMISSION', userId, `Granted ${permission}`)
        return response.data
    } catch (error) {
        console.error('❌ Grant permission failed:', error)
        throw error
    }
}

/**
 * Revoke permission from user
 * @param {number} userId - ID of user to revoke permission
 * @param {string} permission - Permission to revoke
 */
export async function revokePermission(userId, permission) {
    try {
        const response = await api.post(USER_MANAGEMENT_ENDPOINTS.REVOKE_PERMISSION, {
            userId,
            permission,
            metadata: {
                timestamp: new Date().toISOString()
            }
        })

        await logUserAction('REVOKE_PERMISSION', userId, `Revoked ${permission}`)
        return response.data
    } catch (error) {
        console.error('❌ Revoke permission failed:', error)
        throw error
    }
}

// ==================== STATISTICS ====================

/**
 * Get user management statistics
 */
export async function getUserStats() {
    try {
        const response = await api.get(USER_MANAGEMENT_ENDPOINTS.USER_STATS)
        return response.data
    } catch (error) {
        console.error('❌ Get user stats failed:', error)
        throw error
    }
}

/**
 * Get deletion statistics
 */
export async function getDeletionStats() {
    try {
        const response = await api.get(USER_MANAGEMENT_ENDPOINTS.DELETION_STATS)
        return response.data
    } catch (error) {
        console.error('❌ Get deletion stats failed:', error)
        throw error
    }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Check if user can perform action
 * @param {string} action - Action to check
 * @param {Object} user - Current user object
 */
export function canPerformAction(action, user) {
    const permissions = user?.permissions || []

    const actionPermissions = {
        'user.lock': ['user.lock', 'user.manage'],
        'user.unlock': ['user.unlock', 'user.manage'],
        'user.soft_delete': ['user.soft_delete', 'user.manage'],
        'user.hard_delete': ['user.hard_delete', 'user.manage'],
        'user.anonymize': ['user.anonymize', 'user.manage'],
        'user.bulk_operations': ['user.bulk_operations', 'user.manage'],
        'audit.view': ['audit.view', 'audit.manage'],
        'appeal.review': ['appeal.review', 'appeal.manage']
    }

    const requiredPermissions = actionPermissions[action] || []
    return requiredPermissions.some(permission => permissions.includes(permission))
}

/**
 * Get violation reasons for UI
 */
export function getViolationReasons() {
    return [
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
}

/**
 * Get action severity color
 * @param {string} severity - Severity level
 */
export function getSeverityColor(severity) {
    const colors = {
        'LOW': '#28a745',
        'MEDIUM': '#ffc107',
        'HIGH': '#fd7e14',
        'CRITICAL': '#dc3545'
    }
    return colors[severity] || '#6c757d'
}
