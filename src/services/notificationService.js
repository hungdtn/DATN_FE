import api from './api'
import { USER_MANAGEMENT_ENDPOINTS } from '../constants/api'

/**
 * Notification Service - Handles user notifications for account actions
 */

// ==================== NOTIFICATION TYPES ====================

export const NOTIFICATION_TYPES = {
    ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
    ACCOUNT_UNLOCKED: 'ACCOUNT_UNLOCKED',
    ACCOUNT_SOFT_DELETED: 'ACCOUNT_SOFT_DELETED',
    ACCOUNT_RESTORED: 'ACCOUNT_RESTORED',
    ACCOUNT_ANONYMIZED: 'ACCOUNT_ANONYMIZED',
    APPEAL_SUBMITTED: 'APPEAL_SUBMITTED',
    APPEAL_APPROVED: 'APPEAL_APPROVED',
    APPEAL_REJECTED: 'APPEAL_REJECTED',
    PERMISSION_GRANTED: 'PERMISSION_GRANTED',
    PERMISSION_REVOKED: 'PERMISSION_REVOKED'
}

// ==================== NOTIFICATION METHODS ====================

/**
 * Send notification to user about account action
 * @param {number} userId - Target user ID
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 */
export async function sendUserNotification(userId, type, data = {}) {
    try {
        const response = await api.post('/api/notifications/send', {
            userId,
            type,
            data: {
                ...data,
                timestamp: new Date().toISOString(),
                action: type
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Send notification failed:', error)
        throw error
    }
}

/**
 * Send email notification
 * @param {string} email - Recipient email
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 */
export async function sendEmailNotification(email, type, data = {}) {
    try {
        const response = await api.post('/api/notifications/email', {
            email,
            type,
            data: {
                ...data,
                timestamp: new Date().toISOString()
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Send email notification failed:', error)
        throw error
    }
}

/**
 * Send SMS notification
 * @param {string} phone - Recipient phone number
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 */
export async function sendSMSNotification(phone, type, data = {}) {
    try {
        const response = await api.post('/api/notifications/sms', {
            phone,
            type,
            data: {
                ...data,
                timestamp: new Date().toISOString()
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Send SMS notification failed:', error)
        throw error
    }
}

// ==================== SPECIFIC NOTIFICATION FUNCTIONS ====================

/**
 * Notify user about account lock
 * @param {Object} user - User object
 * @param {string} reason - Lock reason
 * @param {string} duration - Lock duration
 */
export async function notifyAccountLocked(user, reason, duration = 'TEMPORARY') {
    const notificationData = {
        reason,
        duration,
        lockDate: new Date().toISOString(),
        appealUrl: `${window.location.origin}/appeal`,
        supportEmail: 'support@cinema.com'
    }

    // Send in-app notification
    await sendUserNotification(user.id, NOTIFICATION_TYPES.ACCOUNT_LOCKED, notificationData)

    // Send email if available
    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.ACCOUNT_LOCKED, notificationData)
    }

    // Send SMS if available
    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.ACCOUNT_LOCKED, notificationData)
    }
}

/**
 * Notify user about account unlock
 * @param {Object} user - User object
 * @param {string} reason - Unlock reason
 */
export async function notifyAccountUnlocked(user, reason) {
    const notificationData = {
        reason,
        unlockDate: new Date().toISOString(),
        loginUrl: `${window.location.origin}/login`
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.ACCOUNT_UNLOCKED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.ACCOUNT_UNLOCKED, notificationData)
    }

    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.ACCOUNT_UNLOCKED, notificationData)
    }
}

/**
 * Notify user about soft delete
 * @param {Object} user - User object
 * @param {string} reason - Deletion reason
 */
export async function notifyAccountSoftDeleted(user, reason) {
    const notificationData = {
        reason,
        deletionDate: new Date().toISOString(),
        appealUrl: `${window.location.origin}/appeal`,
        supportEmail: 'support@cinema.com',
        dataRetention: 'Dữ liệu giao dịch sẽ được giữ lại theo quy định pháp luật'
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.ACCOUNT_SOFT_DELETED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.ACCOUNT_SOFT_DELETED, notificationData)
    }

    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.ACCOUNT_SOFT_DELETED, notificationData)
    }
}

/**
 * Notify user about account restoration
 * @param {Object} user - User object
 * @param {string} reason - Restoration reason
 */
export async function notifyAccountRestored(user, reason) {
    const notificationData = {
        reason,
        restorationDate: new Date().toISOString(),
        loginUrl: `${window.location.origin}/login`
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.ACCOUNT_RESTORED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.ACCOUNT_RESTORED, notificationData)
    }

    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.ACCOUNT_RESTORED, notificationData)
    }
}

/**
 * Notify user about account anonymization
 * @param {Object} user - User object
 * @param {string} reason - Anonymization reason
 */
export async function notifyAccountAnonymized(user, reason) {
    const notificationData = {
        reason,
        anonymizationDate: new Date().toISOString(),
        dataRetention: 'Lịch sử giao dịch được giữ lại cho mục đích kế toán',
        supportEmail: 'support@cinema.com'
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.ACCOUNT_ANONYMIZED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.ACCOUNT_ANONYMIZED, notificationData)
    }

    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.ACCOUNT_ANONYMIZED, notificationData)
    }
}

/**
 * Notify user about appeal submission
 * @param {Object} user - User object
 * @param {string} appealType - Type of appeal
 */
export async function notifyAppealSubmitted(user, appealType) {
    const notificationData = {
        appealType,
        submissionDate: new Date().toISOString(),
        appealId: `APPEAL-${Date.now()}`,
        reviewTime: '3-5 ngày làm việc'
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.APPEAL_SUBMITTED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.APPEAL_SUBMITTED, notificationData)
    }
}

/**
 * Notify user about appeal approval
 * @param {Object} user - User object
 * @param {string} appealType - Type of appeal
 * @param {string} reason - Approval reason
 */
export async function notifyAppealApproved(user, appealType, reason) {
    const notificationData = {
        appealType,
        reason,
        approvalDate: new Date().toISOString(),
        loginUrl: `${window.location.origin}/login`
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.APPEAL_APPROVED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.APPEAL_APPROVED, notificationData)
    }

    if (user.phone) {
        await sendSMSNotification(user.phone, NOTIFICATION_TYPES.APPEAL_APPROVED, notificationData)
    }
}

/**
 * Notify user about appeal rejection
 * @param {Object} user - User object
 * @param {string} appealType - Type of appeal
 * @param {string} reason - Rejection reason
 */
export async function notifyAppealRejected(user, appealType, reason) {
    const notificationData = {
        appealType,
        reason,
        rejectionDate: new Date().toISOString(),
        supportEmail: 'support@cinema.com',
        nextAppealDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
    }

    await sendUserNotification(user.id, NOTIFICATION_TYPES.APPEAL_REJECTED, notificationData)

    if (user.email) {
        await sendEmailNotification(user.email, NOTIFICATION_TYPES.APPEAL_REJECTED, notificationData)
    }
}

// ==================== NOTIFICATION TEMPLATES ====================

/**
 * Get notification template
 * @param {string} type - Notification type
 * @param {Object} data - Template data
 */
export function getNotificationTemplate(type, data = {}) {
    const templates = {
        [NOTIFICATION_TYPES.ACCOUNT_LOCKED]: {
            title: 'Tài khoản của bạn đã bị khóa',
            message: `Tài khoản của bạn đã bị khóa vì: ${data.reason}. Thời gian khóa: ${data.duration === 'TEMPORARY' ? 'Tạm thời' : 'Vĩnh viễn'}.`,
            action: 'Nếu bạn cho rằng đây là sự nhầm lẫn, vui lòng gửi kháng cáo.',
            actionUrl: data.appealUrl
        },

        [NOTIFICATION_TYPES.ACCOUNT_UNLOCKED]: {
            title: 'Tài khoản của bạn đã được mở khóa',
            message: `Tài khoản của bạn đã được mở khóa. Lý do: ${data.reason}.`,
            action: 'Bạn có thể đăng nhập lại ngay bây giờ.',
            actionUrl: data.loginUrl
        },

        [NOTIFICATION_TYPES.ACCOUNT_SOFT_DELETED]: {
            title: 'Tài khoản của bạn đã bị xóa',
            message: `Tài khoản của bạn đã bị xóa vì: ${data.reason}. ${data.dataRetention}`,
            action: 'Nếu bạn cho rằng đây là sự nhầm lẫn, vui lòng gửi kháng cáo.',
            actionUrl: data.appealUrl
        },

        [NOTIFICATION_TYPES.ACCOUNT_RESTORED]: {
            title: 'Tài khoản của bạn đã được khôi phục',
            message: `Tài khoản của bạn đã được khôi phục. Lý do: ${data.reason}.`,
            action: 'Bạn có thể đăng nhập lại ngay bây giờ.',
            actionUrl: data.loginUrl
        },

        [NOTIFICATION_TYPES.ACCOUNT_ANONYMIZED]: {
            title: 'Thông tin cá nhân của bạn đã được ẩn danh',
            message: `Thông tin cá nhân của bạn đã được ẩn danh vì: ${data.reason}. ${data.dataRetention}`,
            action: 'Liên hệ hỗ trợ nếu bạn có thắc mắc.',
            actionUrl: `mailto:${data.supportEmail}`
        },

        [NOTIFICATION_TYPES.APPEAL_SUBMITTED]: {
            title: 'Kháng cáo của bạn đã được gửi',
            message: `Kháng cáo ${data.appealType} của bạn đã được gửi thành công. Mã kháng cáo: ${data.appealId}.`,
            action: `Thời gian xem xét: ${data.reviewTime}.`,
            actionUrl: null
        },

        [NOTIFICATION_TYPES.APPEAL_APPROVED]: {
            title: 'Kháng cáo của bạn đã được chấp nhận',
            message: `Kháng cáo ${data.appealType} của bạn đã được chấp nhận. Lý do: ${data.reason}.`,
            action: 'Bạn có thể đăng nhập lại ngay bây giờ.',
            actionUrl: data.loginUrl
        },

        [NOTIFICATION_TYPES.APPEAL_REJECTED]: {
            title: 'Kháng cáo của bạn đã bị từ chối',
            message: `Kháng cáo ${data.appealType} của bạn đã bị từ chối. Lý do: ${data.reason}.`,
            action: 'Bạn có thể gửi kháng cáo mới sau 30 ngày.',
            actionUrl: null
        }
    }

    return templates[type] || {
        title: 'Thông báo',
        message: 'Bạn có thông báo mới từ hệ thống.',
        action: null,
        actionUrl: null
    }
}

// ==================== BULK NOTIFICATIONS ====================

/**
 * Send bulk notifications
 * @param {Array<number>} userIds - Array of user IDs
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 */
export async function sendBulkNotifications(userIds, type, data = {}) {
    try {
        const response = await api.post('/api/notifications/bulk', {
            userIds,
            type,
            data: {
                ...data,
                timestamp: new Date().toISOString()
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Send bulk notifications failed:', error)
        throw error
    }
}

// ==================== NOTIFICATION HISTORY ====================

/**
 * Get user notification history
 * @param {number} userId - User ID
 * @param {Object} filters - Filter options
 */
export async function getUserNotifications(userId, filters = {}) {
    try {
        const response = await api.get(`/api/notifications/user/${userId}`, {
            params: {
                page: filters.page || 1,
                limit: filters.limit || 20,
                type: filters.type,
                read: filters.read,
                ...filters
            }
        })

        return response.data
    } catch (error) {
        console.error('❌ Get user notifications failed:', error)
        throw error
    }
}

/**
 * Mark notification as read
 * @param {number} notificationId - Notification ID
 */
export async function markNotificationAsRead(notificationId) {
    try {
        const response = await api.put(`/api/notifications/${notificationId}/read`)
        return response.data
    } catch (error) {
        console.error('❌ Mark notification as read failed:', error)
        throw error
    }
}

/**
 * Mark all notifications as read for user
 * @param {number} userId - User ID
 */
export async function markAllNotificationsAsRead(userId) {
    try {
        const response = await api.put(`/api/notifications/user/${userId}/read-all`)
        return response.data
    } catch (error) {
        console.error('❌ Mark all notifications as read failed:', error)
        throw error
    }
}

