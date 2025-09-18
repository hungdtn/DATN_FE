import { ref, computed } from 'vue'
import { USER_PERMISSIONS } from '../constants/api'

/**
 * Composable for managing user permissions and role-based access control
 */
export function usePermissions() {
    // Current user permissions (would come from store/context in real app)
    const userPermissions = ref([])
    const userRole = ref('user')

    // Permission definitions with hierarchical structure
    const permissionHierarchy = {
        // Super admin permissions
        'super_admin': [
            USER_PERMISSIONS.USER_MANAGE,
            USER_PERMISSIONS.USER_LOCK,
            USER_PERMISSIONS.USER_UNLOCK,
            USER_PERMISSIONS.USER_SOFT_DELETE,
            USER_PERMISSIONS.USER_HARD_DELETE,
            USER_PERMISSIONS.USER_ANONYMIZE,
            USER_PERMISSIONS.USER_BULK_OPERATIONS,
            USER_PERMISSIONS.AUDIT_VIEW,
            USER_PERMISSIONS.AUDIT_MANAGE,
            USER_PERMISSIONS.APPEAL_REVIEW,
            USER_PERMISSIONS.APPEAL_MANAGE,
            USER_PERMISSIONS.PERMISSION_GRANT,
            USER_PERMISSIONS.PERMISSION_REVOKE
        ],

        // Admin permissions
        'admin': [
            USER_PERMISSIONS.USER_MANAGE,
            USER_PERMISSIONS.USER_LOCK,
            USER_PERMISSIONS.USER_UNLOCK,
            USER_PERMISSIONS.USER_SOFT_DELETE,
            USER_PERMISSIONS.USER_ANONYMIZE,
            USER_PERMISSIONS.USER_BULK_OPERATIONS,
            USER_PERMISSIONS.AUDIT_VIEW,
            USER_PERMISSIONS.APPEAL_REVIEW
        ],

        // Manager permissions
        'manager': [
            USER_PERMISSIONS.USER_LOCK,
            USER_PERMISSIONS.USER_UNLOCK,
            USER_PERMISSIONS.USER_SOFT_DELETE,
            USER_PERMISSIONS.AUDIT_VIEW
        ],

        // Staff permissions
        'staff': [
            USER_PERMISSIONS.USER_LOCK,
            USER_PERMISSIONS.AUDIT_VIEW
        ],

        // User permissions (minimal)
        'user': []
    }

    // Computed properties
    const hasPermission = computed(() => {
        return (permission) => {
            return userPermissions.value.includes(permission) ||
                userPermissions.value.includes('super_admin')
        }
    })

    const hasAnyPermission = computed(() => {
        return (permissions) => {
            return permissions.some(permission => hasPermission.value(permission))
        }
    })

    const hasAllPermissions = computed(() => {
        return (permissions) => {
            return permissions.every(permission => hasPermission.value(permission))
        }
    })

    const canManageUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_MANAGE)
    })

    const canLockUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_LOCK)
    })

    const canUnlockUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_UNLOCK)
    })

    const canSoftDeleteUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_SOFT_DELETE)
    })

    const canHardDeleteUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_HARD_DELETE)
    })

    const canAnonymizeUsers = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_ANONYMIZE)
    })

    const canBulkOperations = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.USER_BULK_OPERATIONS)
    })

    const canViewAuditLogs = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.AUDIT_VIEW)
    })

    const canManageAuditLogs = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.AUDIT_MANAGE)
    })

    const canReviewAppeals = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.APPEAL_REVIEW)
    })

    const canManageAppeals = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.APPEAL_MANAGE)
    })

    const canGrantPermissions = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.PERMISSION_GRANT)
    })

    const canRevokePermissions = computed(() => {
        return hasPermission.value(USER_PERMISSIONS.PERMISSION_REVOKE)
    })

    // Methods
    const setUserPermissions = (permissions, role = 'user') => {
        userPermissions.value = permissions
        userRole.value = role
    }

    const setUserRole = (role) => {
        userRole.value = role
        // Auto-assign permissions based on role
        userPermissions.value = permissionHierarchy[role] || []
    }

    const addPermission = (permission) => {
        if (!userPermissions.value.includes(permission)) {
            userPermissions.value.push(permission)
        }
    }

    const removePermission = (permission) => {
        const index = userPermissions.value.indexOf(permission)
        if (index > -1) {
            userPermissions.value.splice(index, 1)
        }
    }

    const hasRole = (role) => {
        return userRole.value === role
    }

    const hasAnyRole = (roles) => {
        return roles.includes(userRole.value)
    }

    const isAdmin = computed(() => {
        return hasAnyRole(['admin', 'super_admin'])
    })

    const isManager = computed(() => {
        return hasAnyRole(['manager', 'admin', 'super_admin'])
    })

    const isStaff = computed(() => {
        return hasAnyRole(['staff', 'manager', 'admin', 'super_admin'])
    })

    const isSuperAdmin = computed(() => {
        return hasRole('super_admin')
    })

    // Permission checking for specific actions
    const canPerformUserAction = (action, targetUser = null) => {
        switch (action) {
            case 'LOCK':
                return canLockUsers.value
            case 'UNLOCK':
                return canUnlockUsers.value
            case 'SOFT_DELETE':
                return canSoftDeleteUsers.value
            case 'HARD_DELETE':
                return canHardDeleteUsers.value
            case 'ANONYMIZE':
                return canAnonymizeUsers.value
            case 'BULK_LOCK':
                return canBulkOperations.value && canLockUsers.value
            case 'BULK_SOFT_DELETE':
                return canBulkOperations.value && canSoftDeleteUsers.value
            case 'VIEW_AUDIT':
                return canViewAuditLogs.value
            case 'MANAGE_AUDIT':
                return canManageAuditLogs.value
            case 'REVIEW_APPEAL':
                return canReviewAppeals.value
            case 'MANAGE_APPEAL':
                return canManageAppeals.value
            default:
                return false
        }
    }

    // Get available actions for a user based on their permissions
    const getAvailableActions = (targetUser = null) => {
        const actions = []

        if (canLockUsers.value) {
            actions.push({
                id: 'LOCK',
                label: 'Khóa tài khoản',
                icon: '🔒',
                severity: 'medium'
            })
        }

        if (canUnlockUsers.value) {
            actions.push({
                id: 'UNLOCK',
                label: 'Mở khóa tài khoản',
                icon: '🔓',
                severity: 'low'
            })
        }

        if (canSoftDeleteUsers.value) {
            actions.push({
                id: 'SOFT_DELETE',
                label: 'Xóa mềm',
                icon: '🗑️',
                severity: 'high'
            })
        }

        if (canHardDeleteUsers.value) {
            actions.push({
                id: 'HARD_DELETE',
                label: 'Xóa cứng',
                icon: '💀',
                severity: 'critical'
            })
        }

        if (canAnonymizeUsers.value) {
            actions.push({
                id: 'ANONYMIZE',
                label: 'Ẩn danh',
                icon: '👤',
                severity: 'high'
            })
        }

        return actions
    }

    // Get permission level for an action
    const getActionPermissionLevel = (action) => {
        const levels = {
            'LOCK': 'medium',
            'UNLOCK': 'low',
            'SOFT_DELETE': 'high',
            'HARD_DELETE': 'critical',
            'ANONYMIZE': 'high',
            'BULK_LOCK': 'high',
            'BULK_SOFT_DELETE': 'critical'
        }
        return levels[action] || 'low'
    }

    // Check if user can perform action on target user (considering hierarchy)
    const canPerformActionOnUser = (action, targetUser) => {
        // Super admin can do anything
        if (isSuperAdmin.value) {
            return true
        }

        // Check basic permission
        if (!canPerformUserAction(action, targetUser)) {
            return false
        }

        // Check hierarchy rules
        const currentUserLevel = getRoleLevel(userRole.value)
        const targetUserLevel = getRoleLevel(targetUser?.vaiTro || 'user')

        // Can't perform actions on users with same or higher level
        if (targetUserLevel >= currentUserLevel) {
            return false
        }

        return true
    }

    // Get role level for hierarchy checking
    const getRoleLevel = (role) => {
        const levels = {
            'super_admin': 5,
            'admin': 4,
            'manager': 3,
            'staff': 2,
            'user': 1
        }
        return levels[role?.toLowerCase()] || 1
    }

    // Get user's permission summary
    const getPermissionSummary = () => {
        return {
            role: userRole.value,
            permissions: userPermissions.value,
            canManageUsers: canManageUsers.value,
            canLockUsers: canLockUsers.value,
            canUnlockUsers: canUnlockUsers.value,
            canSoftDeleteUsers: canSoftDeleteUsers.value,
            canHardDeleteUsers: canHardDeleteUsers.value,
            canAnonymizeUsers: canAnonymizeUsers.value,
            canBulkOperations: canBulkOperations.value,
            canViewAuditLogs: canViewAuditLogs.value,
            canManageAuditLogs: canManageAuditLogs.value,
            canReviewAppeals: canReviewAppeals.value,
            canManageAppeals: canManageAppeals.value,
            canGrantPermissions: canGrantPermissions.value,
            canRevokePermissions: canRevokePermissions.value,
            isAdmin: isAdmin.value,
            isManager: isManager.value,
            isStaff: isStaff.value,
            isSuperAdmin: isSuperAdmin.value
        }
    }

    return {
        // State
        userPermissions,
        userRole,

        // Computed
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        canManageUsers,
        canLockUsers,
        canUnlockUsers,
        canSoftDeleteUsers,
        canHardDeleteUsers,
        canAnonymizeUsers,
        canBulkOperations,
        canViewAuditLogs,
        canManageAuditLogs,
        canReviewAppeals,
        canManageAppeals,
        canGrantPermissions,
        canRevokePermissions,
        isAdmin,
        isManager,
        isStaff,
        isSuperAdmin,

        // Methods
        setUserPermissions,
        setUserRole,
        addPermission,
        removePermission,
        hasRole,
        hasAnyRole,
        canPerformUserAction,
        canPerformActionOnUser,
        getAvailableActions,
        getActionPermissionLevel,
        getPermissionSummary
    }
}

