<template>
  <div class="advanced-user-management">
    <!-- Header với các action buttons -->
    <div class="management-header">
      <div class="header-content">
        <h1 class="page-title">
          <span class="icon">👥</span>
          Quản Lý Tài Khoản Nâng Cao
        </h1>
        <p class="page-subtitle">Quản lý, khóa, xóa và theo dõi hoạt động người dùng</p>
      </div>

      <div class="header-actions">
        <button class="btn btn-bulk" @click="showBulkActions = true" :disabled="selectedUsers.length === 0">
          <span class="icon">📦</span>
          Thao tác hàng loạt ({{ selectedUsers.length }})
        </button>

        <button class="btn btn-audit" @click="showAuditLogs = true">
          <span class="icon">📋</span>
          Lịch sử hoạt động
        </button>

        <button class="btn btn-appeals" @click="showAppeals = true">
          <span class="icon">⚖️</span>
          Kháng cáo ({{ pendingAppeals }})
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👤</div>
        <div class="stat-content">
          <div class="stat-number">{{ userStats.totalUsers || 0 }}</div>
          <div class="stat-label">Tổng người dùng</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">🔒</div>
        <div class="stat-content">
          <div class="stat-number">{{ userStats.lockedUsers || 0 }}</div>
          <div class="stat-label">Đã khóa</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">🗑️</div>
        <div class="stat-content">
          <div class="stat-number">{{ userStats.softDeletedUsers || 0 }}</div>
          <div class="stat-label">Xóa mềm</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">⚖️</div>
        <div class="stat-content">
          <div class="stat-number">{{ pendingAppeals }}</div>
          <div class="stat-label">Kháng cáo chờ</div>
        </div>
      </div>
    </div>

    <!-- Filters và Search -->
    <div class="filters-section">
      <div class="search-bar">
        <input type="text" v-model="searchQuery" placeholder="Tìm kiếm theo tên, email, ID..." class="search-input" />
        <button class="search-btn" @click="searchUsers">
          <span class="icon">🔍</span>
        </button>
      </div>

      <div class="filter-controls">
        <select v-model="statusFilter" @change="filterUsers">
          <option value="">Tất cả trạng thái</option>
          <option value="HOAT_DONG">Hoạt động</option>
          <option value="KHONG_HOAT_DONG">Đã khóa</option>
          <option value="SOFT_DELETED">Xóa mềm</option>
          <option value="ANONYMIZED">Ẩn danh</option>
        </select>

        <select v-model="roleFilter" @change="filterUsers">
          <option value="">Tất cả vai trò</option>
          <option value="Admin">Admin</option>
          <option value="User">User</option>
          <option value="Staff">Staff</option>
        </select>

        <select v-model="violationFilter" @change="filterUsers">
          <option value="">Tất cả vi phạm</option>
          <option value="PAYMENT_FRAUD">Gian lận thanh toán</option>
          <option value="SCALPING">Mua vé số lượng lớn</option>
          <option value="SPAM_HARASSMENT">Spam/Quấy rối</option>
          <option value="OTHER">Khác</option>
        </select>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th class="checkbox-col">
              <input type="checkbox" :checked="allSelected" @change="toggleSelectAll" />
            </th>
            <th>ID</th>
            <th>Tên đăng nhập</th>
            <th>Vai trò</th>
            <th>Trạng thái</th>
            <th>Vi phạm</th>
            <th>Ngày tạo</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id" class="user-row">
            <td class="checkbox-col">
              <input type="checkbox" :value="user.id" v-model="selectedUsers" />
            </td>

            <td class="user-id">{{ user.id }}</td>

            <td class="user-info">
              <div class="user-name">{{ user.tenDangNhap }}</div>
              <div class="user-email">{{ user.email || 'N/A' }}</div>
            </td>

            <td class="user-role">
              <span class="role-badge" :class="getRoleClass(user.vaiTro)">
                {{ user.vaiTro }}
              </span>
            </td>

            <td class="user-status">
              <span class="status-badge" :class="getStatusClass(user.trangThai)">
                {{ getStatusLabel(user.trangThai) }}
              </span>
            </td>

            <td class="violation-info">
              <span v-if="user.violationReason" class="violation-badge"
                :class="getViolationClass(user.violationSeverity)">
                {{ getViolationLabel(user.violationReason) }}
              </span>
              <span v-else class="no-violation">Không có</span>
            </td>

            <td class="created-date">
              {{ formatDate(user.ngayTao) }}
            </td>

            <td class="action-buttons">
              <div class="action-group">
                <button class="action-btn lock-btn" @click="handleLockUser(user)"
                  :disabled="user.trangThai === 'KHONG_HOAT_DONG'" title="Khóa tài khoản">
                  🔒
                </button>

                <button class="action-btn unlock-btn" @click="handleUnlockUser(user)"
                  :disabled="user.trangThai === 'HOAT_DONG'" title="Mở khóa tài khoản">
                  🔓
                </button>

                <button class="action-btn soft-delete-btn" @click="handleSoftDeleteUser(user)"
                  :disabled="user.trangThai === 'SOFT_DELETED'" title="Xóa mềm">
                  🗑️
                </button>

                <button class="action-btn anonymize-btn" @click="handleAnonymizeUser(user)"
                  :disabled="user.isAnonymized" title="Ẩn danh">
                  👤
                </button>

                <button class="action-btn audit-btn" @click="showUserAuditLog(user)" title="Xem lịch sử">
                  📋
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Bulk Actions Modal -->
    <BulkActionsModal v-if="showBulkActions" :selectedUsers="selectedUsers" :users="users"
      @close="showBulkActions = false" @action-completed="handleBulkActionCompleted" />

    <!-- Audit Logs Modal -->
    <AuditLogModal v-if="showAuditLogs" :show="showAuditLogs" @close="showAuditLogs = false" />

    <!-- User Action Modal -->
    <UserActionModal v-if="showUserActionModal" :show="showUserActionModal" :user="selectedUser"
      :action="selectedAction" @close="showUserActionModal = false" @action-completed="handleUserActionCompleted" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import {
  softDeleteUser,
  hardDeleteUser,
  anonymizeUser,
  lockUser,
  unlockUser,
  bulkLockUsers,
  bulkSoftDeleteUsers,
  getUserStats,
  getViolationReasons,
  canPerformAction
} from '../services/userManagementService'
import { fetchUsers } from '../services/userService'
import BulkActionsModal from './BulkActionsModal.vue'
import AuditLogModal from './AuditLogModal.vue'
import UserActionModal from './UserActionModal.vue'

// Reactive data
const users = ref([])
const selectedUsers = ref([])
const searchQuery = ref('')
const statusFilter = ref('')
const roleFilter = ref('')
const violationFilter = ref('')
const userStats = ref({})
const pendingAppeals = ref(0)

// Modal states
const showBulkActions = ref(false)
const showAuditLogs = ref(false)
const showAppeals = ref(false)
const showUserActionModal = ref(false)
const selectedUser = ref(null)
const selectedAction = ref('')

// Computed
const allSelected = computed(() => {
  return filteredUsers.value.length > 0 && selectedUsers.value.length === filteredUsers.value.length
})

const filteredUsers = computed(() => {
  let filtered = users.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user =>
      user.tenDangNhap?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.id?.toString().includes(query)
    )
  }

  // Status filter
  if (statusFilter.value) {
    filtered = filtered.filter(user => user.trangThai === statusFilter.value)
  }

  // Role filter
  if (roleFilter.value) {
    filtered = filtered.filter(user => user.vaiTro === roleFilter.value)
  }

  // Violation filter
  if (violationFilter.value) {
    filtered = filtered.filter(user => user.violationReason === violationFilter.value)
  }

  return filtered
})

// Methods
const loadUsers = async () => {
  try {
    const response = await fetchUsers()
    users.value = response.data || []
  } catch (error) {
    console.error('❌ Load users failed:', error)
  }
}

const loadUserStats = async () => {
  try {
    const stats = await getUserStats()
    userStats.value = stats
  } catch (error) {
    console.error('❌ Load user stats failed:', error)
  }
}

const searchUsers = () => {
  // Search is handled by computed property
}

const filterUsers = () => {
  // Filtering is handled by computed property
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedUsers.value = []
  } else {
    selectedUsers.value = filteredUsers.value.map(user => user.id)
  }
}

// User actions
const handleLockUser = (user) => {
  selectedUser.value = user
  selectedAction.value = 'LOCK'
  showUserActionModal.value = true
}

const handleUnlockUser = (user) => {
  selectedUser.value = user
  selectedAction.value = 'UNLOCK'
  showUserActionModal.value = true
}

const handleSoftDeleteUser = (user) => {
  selectedUser.value = user
  selectedAction.value = 'SOFT_DELETE'
  showUserActionModal.value = true
}

const handleAnonymizeUser = (user) => {
  selectedUser.value = user
  selectedAction.value = 'ANONYMIZE'
  showUserActionModal.value = true
}

const showUserAuditLog = (user) => {
  // Implementation for showing user-specific audit log
}

const handleBulkActionCompleted = () => {
  loadUsers()
  loadUserStats()
  selectedUsers.value = []
}

const handleUserActionCompleted = () => {
  loadUsers()
  loadUserStats()
}

// Utility functions
const getRoleClass = (role) => {
  const classes = {
    'Admin': 'role-admin',
    'User': 'role-user',
    'Staff': 'role-staff'
  }
  return classes[role] || 'role-default'
}

const getStatusClass = (status) => {
  const classes = {
    'HOAT_DONG': 'status-active',
    'KHONG_HOAT_DONG': 'status-locked',
    'SOFT_DELETED': 'status-soft-deleted',
    'ANONYMIZED': 'status-anonymized'
  }
  return classes[status] || 'status-default'
}

const getStatusLabel = (status) => {
  const labels = {
    'HOAT_DONG': 'Hoạt động',
    'KHONG_HOAT_DONG': 'Đã khóa',
    'SOFT_DELETED': 'Xóa mềm',
    'ANONYMIZED': 'Ẩn danh'
  }
  return labels[status] || status
}

const getViolationClass = (severity) => {
  const classes = {
    'LOW': 'violation-low',
    'MEDIUM': 'violation-medium',
    'HIGH': 'violation-high',
    'CRITICAL': 'violation-critical'
  }
  return classes[severity] || 'violation-default'
}

const getViolationLabel = (reason) => {
  const reasons = getViolationReasons()
  const violation = reasons.find(r => r.value === reason)
  return violation?.label || reason
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('vi-VN')
}

// Lifecycle
onMounted(() => {
  loadUsers()
  loadUserStats()
})
</script>

<style scoped>
.advanced-user-management {
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
}

.management-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  flex: 1;
}

.page-title {
  margin: 0 0 8px 0;
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-subtitle {
  margin: 0;
  color: #6c757d;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-bulk {
  background: #6f42c1;
  color: white;
}

.btn-bulk:hover:not(:disabled) {
  background: #5a32a3;
}

.btn-audit {
  background: #17a2b8;
  color: white;
}

.btn-audit:hover {
  background: #138496;
}

.btn-appeals {
  background: #fd7e14;
  color: white;
}

.btn-appeals:hover {
  background: #e55a00;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 2rem;
  opacity: 0.8;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  line-height: 1;
}

.stat-label {
  font-size: 0.9rem;
  color: #6c757d;
  margin-top: 4px;
}

.filters-section {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ced4da;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.search-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-btn:hover {
  background: #0056b3;
}

.filter-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.filter-controls select {
  padding: 10px 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 0.9rem;
  background: white;
}

.users-table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  background: #f8f9fa;
  padding: 16px 12px;
  text-align: left;
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #dee2e6;
}

.users-table td {
  padding: 12px;
  border-bottom: 1px solid #e9ecef;
  vertical-align: middle;
}

.user-row:hover {
  background: #f8f9fa;
}

.checkbox-col {
  width: 40px;
  text-align: center;
}

.user-id {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #6c757d;
}

.user-info {
  min-width: 150px;
}

.user-name {
  font-weight: 500;
  color: #2c3e50;
}

.user-email {
  font-size: 0.8rem;
  color: #6c757d;
}

.role-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.role-admin {
  background: #dc3545;
  color: white;
}

.role-user {
  background: #28a745;
  color: white;
}

.role-staff {
  background: #007bff;
  color: white;
}

.role-default {
  background: #6c757d;
  color: white;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-active {
  background: #d4edda;
  color: #155724;
}

.status-locked {
  background: #f8d7da;
  color: #721c24;
}

.status-soft-deleted {
  background: #fff3cd;
  color: #856404;
}

.status-anonymized {
  background: #e2e3e5;
  color: #383d41;
}

.status-default {
  background: #f8f9fa;
  color: #495057;
}

.violation-badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: 500;
}

.violation-low {
  background: #d4edda;
  color: #155724;
}

.violation-medium {
  background: #fff3cd;
  color: #856404;
}

.violation-high {
  background: #f8d7da;
  color: #721c24;
}

.violation-critical {
  background: #f5c6cb;
  color: #721c24;
}

.violation-default {
  background: #e9ecef;
  color: #495057;
}

.no-violation {
  color: #6c757d;
  font-style: italic;
  font-size: 0.8rem;
}

.created-date {
  font-size: 0.9rem;
  color: #6c757d;
}

.action-buttons {
  min-width: 200px;
}

.action-group {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.action-btn {
  background: none;
  border: 1px solid #dee2e6;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.action-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #adb5bd;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.lock-btn:hover:not(:disabled) {
  background: #fff3cd;
}

.unlock-btn:hover:not(:disabled) {
  background: #d1ecf1;
}

.soft-delete-btn:hover:not(:disabled) {
  background: #f8d7da;
}

.anonymize-btn:hover:not(:disabled) {
  background: #e2e3e5;
}

.audit-btn:hover:not(:disabled) {
  background: #d1ecf1;
}

/* Responsive */
@media (max-width: 768px) {
  .management-header {
    flex-direction: column;
    gap: 16px;
  }

  .header-actions {
    width: 100%;
    justify-content: stretch;
  }

  .btn {
    flex: 1;
    justify-content: center;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-controls {
    grid-template-columns: 1fr;
  }

  .users-table {
    font-size: 0.8rem;
  }

  .action-group {
    flex-direction: column;
  }
}
</style>
