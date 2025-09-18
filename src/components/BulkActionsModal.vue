<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="bulk-actions-modal">
      <div class="modal-header">
        <h2 class="modal-title">
          <span class="icon">📦</span>
          Thao tác hàng loạt
        </h2>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <div class="modal-content">
        <!-- Selected Users Info -->
        <div class="selected-users-info">
          <h3>Đã chọn {{ selectedUsers.length }} người dùng:</h3>
          <div class="users-list">
            <div v-for="userId in selectedUsers" :key="userId" class="user-item">
              <span class="user-name">{{ getUserName(userId) }}</span>
              <span class="user-role">{{ getUserRole(userId) }}</span>
            </div>
          </div>
        </div>

        <!-- Action Selection -->
        <div class="action-selection">
          <h3>Chọn hành động:</h3>
          <div class="action-options">
            <label class="action-option">
              <input type="radio" v-model="selectedAction" value="LOCK" :disabled="!canPerformAction('user.lock')" />
              <div class="action-content">
                <span class="action-icon">🔒</span>
                <div class="action-info">
                  <div class="action-title">Khóa tài khoản</div>
                  <div class="action-description">Khóa tạm thời các tài khoản đã chọn</div>
                </div>
              </div>
            </label>

            <label class="action-option">
              <input type="radio" v-model="selectedAction" value="UNLOCK"
                :disabled="!canPerformAction('user.unlock')" />
              <div class="action-content">
                <span class="action-icon">🔓</span>
                <div class="action-info">
                  <div class="action-title">Mở khóa tài khoản</div>
                  <div class="action-description">Mở khóa các tài khoản đã chọn</div>
                </div>
              </div>
            </label>

            <label class="action-option">
              <input type="radio" v-model="selectedAction" value="SOFT_DELETE"
                :disabled="!canPerformAction('user.soft_delete')" />
              <div class="action-content">
                <span class="action-icon">🗑️</span>
                <div class="action-info">
                  <div class="action-title">Xóa mềm</div>
                  <div class="action-description">Đánh dấu xóa nhưng giữ dữ liệu</div>
                </div>
              </div>
            </label>

            <label class="action-option">
              <input type="radio" v-model="selectedAction" value="ANONYMIZE"
                :disabled="!canPerformAction('user.anonymize')" />
              <div class="action-content">
                <span class="action-icon">👤</span>
                <div class="action-info">
                  <div class="action-title">Ẩn danh</div>
                  <div class="action-description">Ẩn thông tin cá nhân nhưng giữ lịch sử giao dịch</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        <!-- Reason Selection -->
        <div v-if="selectedAction" class="reason-selection">
          <h3>Lý do thực hiện:</h3>
          <div class="reason-options">
            <select v-model="selectedReason" class="reason-select">
              <option value="">Chọn lý do...</option>
              <option v-for="reason in violationReasons" :key="reason.value" :value="reason.value">
                {{ reason.label }}
              </option>
            </select>
          </div>

          <div class="custom-reason">
            <label>Lý do tùy chỉnh (nếu cần):</label>
            <textarea v-model="customReason" placeholder="Mô tả chi tiết lý do thực hiện hành động..."
              class="reason-textarea" rows="3"></textarea>
          </div>
        </div>

        <!-- Confirmation -->
        <div v-if="selectedAction && selectedReason" class="confirmation-section">
          <div class="confirmation-warning">
            <span class="warning-icon">⚠️</span>
            <div class="warning-content">
              <h4>Xác nhận thao tác</h4>
              <p>
                Bạn sắp thực hiện hành động <strong>{{ getActionLabel(selectedAction) }}</strong>
                trên <strong>{{ selectedUsers.length }}</strong> tài khoản với lý do:
                <strong>{{ getReasonLabel(selectedReason) }}</strong>
              </p>
              <p class="warning-text">
                Hành động này sẽ được ghi lại trong audit log và không thể hoàn tác dễ dàng.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-secondary" @click="closeModal">
          Hủy
        </button>
        <button class="btn btn-primary" @click="executeBulkAction" :disabled="!canExecute || isExecuting">
          <span v-if="isExecuting" class="loading-spinner"></span>
          {{ isExecuting ? 'Đang thực hiện...' : 'Thực hiện' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  bulkLockUsers,
  bulkSoftDeleteUsers,
  getViolationReasons,
  canPerformAction as checkPermission
} from '../services/userManagementService'

// Props
const props = defineProps({
  selectedUsers: {
    type: Array,
    required: true
  },
  users: {
    type: Array,
    required: true
  }
})

// Emits
const emit = defineEmits(['close', 'action-completed'])

// Reactive data
const selectedAction = ref('')
const selectedReason = ref('')
const customReason = ref('')
const isExecuting = ref(false)
const violationReasons = ref([])

// Computed
const canExecute = computed(() => {
  return selectedAction.value && selectedReason.value && !isExecuting.value
})

// Methods
const closeModal = () => {
  emit('close')
}

const getUserName = (userId) => {
  const user = props.users.find(u => u.id === userId)
  return user?.tenDangNhap || `User ${userId}`
}

const getUserRole = (userId) => {
  const user = props.users.find(u => u.id === userId)
  return user?.vaiTro || 'Unknown'
}

const canPerformAction = (action) => {
  // In real implementation, get current user from store/context
  const currentUser = { permissions: ['user.manage'] } // Mock
  return checkPermission(action, currentUser)
}

const getActionLabel = (action) => {
  const labels = {
    'LOCK': 'Khóa tài khoản',
    'UNLOCK': 'Mở khóa tài khoản',
    'SOFT_DELETE': 'Xóa mềm',
    'ANONYMIZE': 'Ẩn danh'
  }
  return labels[action] || action
}

const getReasonLabel = (reason) => {
  const reasonObj = violationReasons.value.find(r => r.value === reason)
  return reasonObj?.label || reason
}

const executeBulkAction = async () => {
  if (!canExecute.value) return

  isExecuting.value = true

  try {
    const reason = customReason.value || getReasonLabel(selectedReason.value)

    switch (selectedAction.value) {
      case 'LOCK':
        await bulkLockUsers(props.selectedUsers, reason)
        break
      case 'UNLOCK':
        // Implement bulk unlock
        break
      case 'SOFT_DELETE':
        await bulkSoftDeleteUsers(props.selectedUsers, reason)
        break
      case 'ANONYMIZE':
        // Implement bulk anonymize
        break
    }

    emit('action-completed')
    closeModal()
  } catch (error) {
    console.error('❌ Bulk action failed:', error)
    alert('Có lỗi xảy ra khi thực hiện thao tác hàng loạt!')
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
.bulk-actions-modal {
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

.selected-users-info {
  margin-bottom: 24px;
}

.selected-users-info h3 {
  margin: 0 0 12px 0;
  font-size: 1.1rem;
  color: #2c3e50;
}

.users-list {
  max-height: 120px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 8px;
}

.user-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  border-radius: 4px;
  margin-bottom: 4px;
  background: #f8f9fa;
}

.user-item:last-child {
  margin-bottom: 0;
}

.user-name {
  font-weight: 500;
  color: #2c3e50;
}

.user-role {
  font-size: 0.8rem;
  color: #6c757d;
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
}

.action-selection {
  margin-bottom: 24px;
}

.action-selection h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: #2c3e50;
}

.action-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-option {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-option:hover {
  border-color: #007bff;
  background: #f8f9fa;
}

.action-option input[type="radio"] {
  margin-right: 12px;
  transform: scale(1.2);
}

.action-option input[type="radio"]:checked+.action-content {
  color: #007bff;
}

.action-option:has(input:checked) {
  border-color: #007bff;
  background: #e3f2fd;
}

.action-option:has(input:disabled) {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.action-icon {
  font-size: 1.5rem;
}

.action-info {
  flex: 1;
}

.action-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.action-description {
  font-size: 0.9rem;
  color: #6c757d;
}

.reason-selection {
  margin-bottom: 24px;
}

.reason-selection h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: #2c3e50;
}

.reason-select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 1rem;
  margin-bottom: 16px;
}

.custom-reason {
  margin-top: 16px;
}

.custom-reason label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #495057;
}

.reason-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 0.9rem;
  resize: vertical;
  min-height: 80px;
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

.warning-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.warning-content h4 {
  margin: 0 0 8px 0;
  color: #856404;
}

.warning-content p {
  margin: 0 0 8px 0;
  color: #856404;
}

.warning-content p:last-child {
  margin-bottom: 0;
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
  .bulk-actions-modal {
    width: 98%;
    max-height: 95vh;
  }

  .action-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .modal-actions {
    flex-direction: column;
  }

  .btn {
    justify-content: center;
  }
}
</style>
