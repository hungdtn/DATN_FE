<template>
  <div v-if="show" class="modal-overlay" @click.self="closeModal">
    <div class="audit-log-modal">
      <div class="modal-header">
        <h2 class="modal-title">
          <span class="icon">📋</span>
          Lịch sử hoạt động - {{ targetUser?.tenDangNhap || 'Hệ thống' }}
        </h2>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <div class="filter-row">
          <div class="filter-group">
            <label>Hành động:</label>
            <select v-model="filters.action" @change="loadAuditLogs">
              <option value="">Tất cả</option>
              <option value="LOCK">Khóa tài khoản</option>
              <option value="UNLOCK">Mở khóa</option>
              <option value="SOFT_DELETE">Xóa mềm</option>
              <option value="HARD_DELETE">Xóa cứng</option>
              <option value="RESTORE">Khôi phục</option>
              <option value="ANONYMIZE">Ẩn danh</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Từ ngày:</label>
            <input type="date" v-model="filters.startDate" @change="loadAuditLogs" />
          </div>

          <div class="filter-group">
            <label>Đến ngày:</label>
            <input type="date" v-model="filters.endDate" @change="loadAuditLogs" />
          </div>

          <div class="filter-group">
            <label>Admin:</label>
            <select v-model="filters.adminId" @change="loadAuditLogs">
              <option value="">Tất cả</option>
              <option v-for="admin in admins" :key="admin.id" :value="admin.id">
                {{ admin.tenDangNhap }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Audit Logs Table -->
      <div class="audit-logs-container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Đang tải lịch sử...</p>
        </div>

        <div v-else-if="auditLogs.length === 0" class="empty-state">
          <div class="empty-icon">📝</div>
          <p>Không có lịch sử hoạt động nào</p>
        </div>

        <div v-else class="audit-logs-table">
          <table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Hành động</th>
                <th>Admin thực hiện</th>
                <th>Lý do</th>
                <th>IP Address</th>
                <th>Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in auditLogs" :key="log.id" class="audit-log-row">
                <td class="timestamp">
                  <div class="time">{{ formatDateTime(log.created_at) }}</div>
                </td>

                <td class="action">
                  <span class="action-badge" :class="getActionClass(log.action)">
                    {{ getActionLabel(log.action) }}
                  </span>
                </td>

                <td class="admin">
                  <div class="admin-info">
                    <span class="admin-name">{{ log.admin?.tenDangNhap || 'Hệ thống' }}</span>
                    <span class="admin-role">{{ log.admin?.vaiTro || '' }}</span>
                  </div>
                </td>

                <td class="reason">
                  <div class="reason-text">{{ log.reason || 'Không có lý do' }}</div>
                </td>

                <td class="ip">
                  <code class="ip-address">{{ log.ip_address || 'N/A' }}</code>
                </td>

                <td class="details">
                  <button class="details-btn" @click="showLogDetails(log)" :disabled="!log.metadata">
                    <span class="icon">🔍</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pagination">
          <button class="page-btn" @click="changePage(currentPage - 1)" :disabled="currentPage <= 1">
            ← Trước
          </button>

          <span class="page-info">
            Trang {{ currentPage }} / {{ totalPages }}
          </span>

          <button class="page-btn" @click="changePage(currentPage + 1)" :disabled="currentPage >= totalPages">
            Sau →
          </button>
        </div>
      </div>

      <!-- Export Actions -->
      <div class="modal-actions">
        <button class="btn btn-secondary" @click="exportLogs">
          <span class="icon">📊</span>
          Xuất Excel
        </button>
        <button class="btn btn-primary" @click="closeModal">
          Đóng
        </button>
      </div>
    </div>

    <!-- Log Details Modal -->
    <div v-if="showDetailsModal" class="modal-overlay" @click.self="closeDetailsModal">
      <div class="details-modal">
        <div class="modal-header">
          <h3>Chi tiết hoạt động</h3>
          <button class="close-btn" @click="closeDetailsModal">×</button>
        </div>

        <div class="details-content">
          <div class="detail-section">
            <h4>Thông tin cơ bản</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>Hành động:</label>
                <span class="action-badge" :class="getActionClass(selectedLog?.action)">
                  {{ getActionLabel(selectedLog?.action) }}
                </span>
              </div>
              <div class="detail-item">
                <label>Thời gian:</label>
                <span>{{ formatDateTime(selectedLog?.created_at) }}</span>
              </div>
              <div class="detail-item">
                <label>Admin:</label>
                <span>{{ selectedLog?.admin?.tenDangNhap || 'Hệ thống' }}</span>
              </div>
              <div class="detail-item">
                <label>IP Address:</label>
                <code>{{ selectedLog?.ip_address || 'N/A' }}</code>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>Lý do</h4>
            <p class="reason-text">{{ selectedLog?.reason || 'Không có lý do' }}</p>
          </div>

          <div v-if="selectedLog?.metadata" class="detail-section">
            <h4>Metadata</h4>
            <pre class="metadata-json">{{ JSON.stringify(selectedLog.metadata, null, 2) }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { getAuditLogs } from '../services/userManagementService'
import { fetchUsers } from '../services/userService'

// Props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  targetUserId: {
    type: Number,
    default: null
  },
  targetUser: {
    type: Object,
    default: null
  }
})

// Emits
const emit = defineEmits(['close'])

// Reactive data
const loading = ref(false)
const auditLogs = ref([])
const admins = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const showDetailsModal = ref(false)
const selectedLog = ref(null)

// Filters
const filters = reactive({
  action: '',
  startDate: '',
  endDate: '',
  adminId: ''
})

// Methods
const closeModal = () => {
  emit('close')
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedLog.value = null
}

const loadAuditLogs = async () => {
  loading.value = true
  try {
    const response = await getAuditLogs({
      ...filters,
      page: currentPage.value,
      limit: 20,
      targetUserId: props.targetUserId
    })

    auditLogs.value = response.data || []
    totalPages.value = response.totalPages || 1
  } catch (error) {
    console.error('❌ Load audit logs failed:', error)
    auditLogs.value = []
  } finally {
    loading.value = false
  }
}

const loadAdmins = async () => {
  try {
    const response = await fetchUsers()
    admins.value = (response.data || []).filter(user =>
      user.vaiTro?.toLowerCase().includes('admin') ||
      user.vaiTro?.toLowerCase().includes('quan tri')
    )
  } catch (error) {
    console.error('❌ Load admins failed:', error)
    admins.value = []
  }
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadAuditLogs()
  }
}

const showLogDetails = (log) => {
  selectedLog.value = log
  showDetailsModal.value = true
}

const exportLogs = () => {
  // Implementation for exporting logs to Excel
  const csvContent = generateCSV()
  downloadCSV(csvContent, `audit-logs-${new Date().toISOString().split('T')[0]}.csv`)
}

const generateCSV = () => {
  const headers = ['Thời gian', 'Hành động', 'Admin', 'Lý do', 'IP Address']
  const rows = auditLogs.value.map(log => [
    formatDateTime(log.created_at),
    getActionLabel(log.action),
    log.admin?.tenDangNhap || 'Hệ thống',
    log.reason || '',
    log.ip_address || 'N/A'
  ])

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

const downloadCSV = (content, filename) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Utility functions
const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const getActionLabel = (action) => {
  const labels = {
    'LOCK': 'Khóa tài khoản',
    'UNLOCK': 'Mở khóa tài khoản',
    'SOFT_DELETE': 'Xóa mềm',
    'HARD_DELETE': 'Xóa cứng',
    'RESTORE': 'Khôi phục',
    'ANONYMIZE': 'Ẩn danh',
    'BULK_LOCK': 'Khóa hàng loạt',
    'BULK_SOFT_DELETE': 'Xóa mềm hàng loạt',
    'GRANT_PERMISSION': 'Cấp quyền',
    'REVOKE_PERMISSION': 'Thu hồi quyền',
    'REVIEW_APPEAL': 'Xem xét kháng cáo'
  }
  return labels[action] || action
}

const getActionClass = (action) => {
  const classes = {
    'LOCK': 'action-lock',
    'UNLOCK': 'action-unlock',
    'SOFT_DELETE': 'action-soft-delete',
    'HARD_DELETE': 'action-hard-delete',
    'RESTORE': 'action-restore',
    'ANONYMIZE': 'action-anonymize',
    'BULK_LOCK': 'action-bulk-lock',
    'BULK_SOFT_DELETE': 'action-bulk-soft-delete',
    'GRANT_PERMISSION': 'action-grant',
    'REVOKE_PERMISSION': 'action-revoke',
    'REVIEW_APPEAL': 'action-review'
  }
  return classes[action] || 'action-default'
}

// Watchers
watch(() => props.show, (newVal) => {
  if (newVal) {
    loadAuditLogs()
    loadAdmins()
  }
})

// Lifecycle
onMounted(() => {
  if (props.show) {
    loadAuditLogs()
    loadAdmins()
  }
})
</script>

<style scoped>
.audit-log-modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  max-width: 1200px;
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

.filters-section {
  padding: 20px 24px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.filter-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #495057;
}

.filter-group select,
.filter-group input {
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.filter-group select:focus,
.filter-group input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.audit-logs-container {
  flex: 1;
  overflow: auto;
  padding: 20px 24px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #6c757d;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e9ecef;
  border-top: 3px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.audit-logs-table {
  overflow-x: auto;
}

.audit-logs-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.audit-logs-table th {
  background: #f8f9fa;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #dee2e6;
  white-space: nowrap;
}

.audit-logs-table td {
  padding: 12px;
  border-bottom: 1px solid #e9ecef;
  vertical-align: top;
}

.audit-log-row:hover {
  background: #f8f9fa;
}

.timestamp .time {
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  color: #6c757d;
}

.action-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.action-lock {
  background: #fff3cd;
  color: #856404;
}

.action-unlock {
  background: #d1ecf1;
  color: #0c5460;
}

.action-soft-delete {
  background: #f8d7da;
  color: #721c24;
}

.action-hard-delete {
  background: #f5c6cb;
  color: #721c24;
}

.action-restore {
  background: #d4edda;
  color: #155724;
}

.action-anonymize {
  background: #e2e3e5;
  color: #383d41;
}

.action-bulk-lock {
  background: #ffeaa7;
  color: #6c5ce7;
}

.action-bulk-soft-delete {
  background: #fab1a0;
  color: #e17055;
}

.action-grant {
  background: #a8e6cf;
  color: #00b894;
}

.action-revoke {
  background: #ff7675;
  color: #d63031;
}

.action-review {
  background: #74b9ff;
  color: #0984e3;
}

.action-default {
  background: #e9ecef;
  color: #495057;
}

.admin-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.admin-name {
  font-weight: 500;
  color: #2c3e50;
}

.admin-role {
  font-size: 0.75rem;
  color: #6c757d;
}

.reason-text {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ip-address {
  background: #f8f9fa;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 0.75rem;
  color: #495057;
}

.details-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.details-btn:hover:not(:disabled) {
  background: #0056b3;
}

.details-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 16px 0;
}

.page-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #0056b3;
}

.page-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.page-info {
  font-weight: 500;
  color: #495057;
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
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover {
  background: #0056b3;
}

/* Details Modal */
.details-modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow: hidden;
}

.details-content {
  padding: 24px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #2c3e50;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6c757d;
}

.detail-item span,
.detail-item code {
  font-size: 0.875rem;
  color: #2c3e50;
}

.reason-text {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid #007bff;
  font-style: italic;
}

.metadata-json {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  font-size: 0.8rem;
  color: #495057;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

/* Responsive */
@media (max-width: 768px) {
  .audit-log-modal {
    width: 98%;
    max-height: 95vh;
  }

  .filter-row {
    grid-template-columns: 1fr;
  }

  .audit-logs-table {
    font-size: 0.8rem;
  }

  .audit-logs-table th,
  .audit-logs-table td {
    padding: 8px;
  }
}
</style>
