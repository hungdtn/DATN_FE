<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="user-action-modal">
      <div class="modal-header">
        <h2 class="modal-title">
          <span class="icon">{{ getActionIcon(action) }}</span>
          {{ getActionTitle(action) }}
        </h2>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <div class="modal-content">
        <!-- User Info -->
        <div class="user-info-section">
          <h3>Thông tin người dùng</h3>
          <div class="user-details">
            <div class="user-avatar">
              <span class="avatar-icon">👤</span>
            </div>
            <div class="user-data">
              <div class="user-name">{{ user.tenDangNhap }}</div>
              <div class="user-email">{{ user.email || 'N/A' }}</div>
              <div class="user-role">
                <span class="role-badge" :class="getRoleClass(user.vaiTro)">
                  {{ user.vaiTro }}
                </span>
              </div>
              <div class="user-status">
                <span class="status-badge" :class="getStatusClass(user.trangThai)">
                  {{ getStatusLabel(user.trangThai) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Details -->
        <div class="action-details-section">
          <h3>Chi tiết hành động</h3>

          <!-- Reason Selection -->
          <div class="reason-selection">
            <label class="form-label">Lý do thực hiện:</label>
            <select v-model="selectedReason" class="reason-select" required>
              <option value="">Chọn lý do...</option>
              <option v-for="reason in violationReasons" :key="reason.value" :value="reason.value">
                {{ reason.label }}
              </option>
            </select>
          </div>

          <!-- Custom Reason -->
          <div class="custom-reason">
            <label class="form-label">Mô tả chi tiết:</label>
            <textarea v-model="customReason" placeholder="Mô tả chi tiết lý do thực hiện hành động..."
              class="reason-textarea" rows="4" required></textarea>
          </div>

          <!-- Action-specific options -->
          <div v-if="action === 'LOCK'" class="action-options">
            <label class="form-label">Thời gian khóa:</label>
            <div class="duration-options">
              <label class="duration-option">
                <input type="radio" v-model="lockDuration" value="TEMPORARY" />
                <span>Khóa tạm thời (có thể mở lại)</span>
              </label>
              <label class="duration-option">
                <input type="radio" v-model="lockDuration" value="PERMANENT" />
                <span>Khóa vĩnh viễn</span>
              </label>
            </div>
          </div>

          <div v-if="action === 'SOFT_DELETE'" class="action-options">
            <div class="warning-box">
              <span class="warning-icon">⚠️</span>
              <div class="warning-content">
                <h4>Lưu ý về xóa mềm</h4>
                <ul>
                  <li>Dữ liệu người dùng sẽ được giữ lại trong database</li>
                  <li>Lịch sử giao dịch và hóa đơn sẽ được bảo toàn</li>
                  <li>Tài khoản sẽ không hiển thị trong danh sách người dùng thông thường</li>
                  <li>Có thể khôi phục tài khoản sau này nếu cần</li>
                </ul>
              </div>
            </div>
          </div>

          <div v-if="action === 'ANONYMIZE'" class="action-options">
            <div class="warning-box">
              <span class="warning-icon">ℹ️</span>
              <div class="warning-content">
                <h4>Thông tin về ẩn danh</h4>
                <ul>
                  <li>Thông tin cá nhân (tên, email, số điện thoại) sẽ được ẩn</li>
                  <li>Lịch sử giao dịch và hóa đơn sẽ được giữ nguyên</li>
                  <li>Dữ liệu kế toán và báo cáo sẽ không bị ảnh hưởng</li>
                  <li>Hành động này không thể hoàn tác</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Confirmation -->
        <div v-if="canConfirm" class="confirmation-section">
          <div class="confirmation-warning">
            <span class="warning-icon">⚠️</span>
            <div class="warning-content">
              <h4>Xác nhận thực hiện</h4>
              <p>
                Bạn sắp thực hiện hành động <strong>{{ getActionTitle(action) }}</strong>
                trên tài khoản <strong>{{ user.tenDangNhap }}</strong>
              </p>
              <p class="reason-display">
                <strong>Lý do:</strong> {{ getReasonLabel(selectedReason) }}
              </p>
              <p v-if="customReason" class="custom-reason-display">
                <strong>Mô tả:</strong> {{ customReason }}
              </p>
              <p class="warning-text">
                Hành động này sẽ được ghi lại trong audit log.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-secondary" @click="closeModal">
          Hủy
        </button>
        <button class="btn btn-primary" @click="executeAction" :disabled="!canConfirm || isExecuting">
          <span v-if="isExecuting" class="loading-spinner"></span>
          {{ isExecuting ? 'Đang thực hiện...' : 'Xác nhận' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  lockUser,
  unlockUser,
  softDeleteUser,
  anonymizeUser,
  getViolationReasons
} from '../services/userManagementService'

// Props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  user: {
    type: Object,
    required: true
  },
  action: {
    type: String,
    required: true
  }
})

// Emits
const emit = defineEmits(['close', 'action-completed'])

// Reactive data
const selectedReason = ref('')
const customReason = ref('')
const lockDuration = ref('TEMPORARY')
const isExecuting = ref(false)
const violationReasons = ref([])

// Computed
const canConfirm = computed(() => {
  return selectedReason.value && customReason.value.trim() && !isExecuting.value
})

// Methods
const closeModal = () => {
  emit('close')
}

const getActionIcon = (action) => {
  const icons = {
    'LOCK': '🔒',
    'UNLOCK': '🔓',
    'SOFT_DELETE': '🗑️',
    'ANONYMIZE': '👤'
  }
  return icons[action] || '⚙️'
}

const getActionTitle = (action) => {
  const titles = {
    'LOCK': 'Khóa tài khoản',
    'UNLOCK': 'Mở khóa tài khoản',
    'SOFT_DELETE': 'Xóa mềm tài khoản',
    'ANONYMIZE': 'Ẩn danh tài khoản'
  }
  return titles[action] || action
}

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

const getReasonLabel = (reason) => {
  const reasonObj = violationReasons.value.find(r => r.value === reason)
  return reasonObj?.label || reason
}

const executeAction = async () => {
  if (!canConfirm.value) return

  isExecuting.value = true

  try {
    const reason = customReason.value.trim()
    const metadata = {
      selectedReason: selectedReason.value,
      lockDuration: lockDuration.value
    }

    switch (props.action) {
      case 'LOCK':
        await lockUser(props.user.id, reason, lockDuration.value)
        break
      case 'UNLOCK':
        await unlockUser(props.user.id, reason)
        break
      case 'SOFT_DELETE':
        await softDeleteUser(props.user.id, reason, metadata)
        break
      case 'ANONYMIZE':
        await anonymizeUser(props.user.id, reason)
        break
    }

    emit('action-completed')
    closeModal()
  } catch (error) {
    console.error('❌ User action failed:', error)
    alert('Có lỗi xảy ra khi thực hiện hành động!')
  } finally {
    isExecuting.value = false
  }
}

// Lifecycle
onMounted(() => {
  violationReasons.value = getViolationReasons()
})
</script>

<style scoped>
.user-action-modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  max-width: 600px;
  width: 95%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.modal-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e9ecef;
  color: #495057;
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.user-info-section,
.action-details-section {
  margin-bottom: 24px;
}

.user-info-section h3,
.action-details-section h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: #2c3e50;
  border-bottom: 2px solid #e9ecef;
  padding-bottom: 8px;
}

.user-details {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.user-avatar {
  flex-shrink: 0;
}

.avatar-icon {
  font-size: 3rem;
  opacity: 0.7;
}

.user-data {
  flex: 1;
}

.user-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.user-email {
  color: #6c757d;
  margin-bottom: 8px;
}

.user-role,
.user-status {
  margin-bottom: 4px;
}

.role-badge,
.status-badge {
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

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #495057;
}

.reason-select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 1rem;
  margin-bottom: 16px;
}

.reason-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 0.9rem;
  resize: vertical;
  min-height: 100px;
}

.action-options {
  margin-top: 16px;
}

.duration-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.duration-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.duration-option:hover {
  background: #f8f9fa;
}

.duration-option input[type="radio"] {
  margin: 0;
}

.warning-box {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 8px;
}

.warning-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.warning-content h4 {
  margin: 0 0 8px 0;
  color: #1976d2;
}

.warning-content ul {
  margin: 0;
  padding-left: 20px;
  color: #1976d2;
}

.warning-content li {
  margin-bottom: 4px;
}

.confirmation-section {
  margin-bottom: 24px;
}

.confirmation-warning {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
}

.confirmation-warning .warning-content h4 {
  margin: 0 0 8px 0;
  color: #856404;
}

.confirmation-warning .warning-content p {
  margin: 0 0 8px 0;
  color: #856404;
}

.confirmation-warning .warning-content p:last-child {
  margin-bottom: 0;
}

.reason-display,
.custom-reason-display {
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 4px;
  border-left: 3px solid #007bff;
}

.warning-text {
  font-style: italic;
  font-size: 0.9rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #545b62;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #0056b3;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .user-action-modal {
    width: 98%;
    max-height: 95vh;
  }

  .user-details {
    flex-direction: column;
    text-align: center;
  }

  .duration-options {
    gap: 12px;
  }

  .modal-actions {
    flex-direction: column;
  }

  .btn {
    justify-content: center;
  }
}
</style>
