<template>
  <div class="admin-page-container">
    <!-- Header Section -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <span class="icon">👥</span>
          Quản Lý Tài Khoản Người Dùng
        </h1>
        <p class="page-subtitle">Quản lý và theo dõi tất cả tài khoản trong hệ thống</p>
      </div>
      <div class="header-actions beautiful-actions">
        <button class="btn btn-refresh" @click="refreshData" :disabled="isLoading">
          <span class="btn-icon big">🔄</span>
          <span class="btn-text">Làm mới</span>
        </button>
        <button class="btn btn-export" @click="exportUsers">
          <span class="btn-icon big">📊</span>
          <span class="btn-text">Xuất Excel</span>
        </button>
        <button class="btn btn-trash" @click="showTrash">
          <span class="btn-icon big">🗑️</span>
          <span class="btn-text">Thùng rác</span>
        </button>
      </div>
    </div>


    <!-- Stats Cards -->
    <div class="stats-section">
      <div class="stat-card">
        <div class="stat-icon">👤</div>
        <div class="stat-content">
          <div class="stat-number">{{ users.length }}</div>
          <div class="stat-label">Tổng người dùng</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-number">{{ activeUsers }}</div>
          <div class="stat-label">Đang hoạt động</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">👑</div>
        <div class="stat-content">
          <div class="stat-number">{{ adminUsers }}</div>
          <div class="stat-label">Quản trị viên</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-number">{{ totalPages }}</div>
          <div class="stat-label">Trang dữ liệu</div>
        </div>
      </div>
    </div>

    <!-- Table Section (restore original structure) -->
    <div class="table-section">
      <div class="table-header">
        <h3 class="table-title">Danh sách người dùng</h3>
        <div class="table-actions">
          <!-- Advanced Filters -->
          <div class="filters-section">
            <select v-model="roleFilter" class="filter-select" @change="applyFilters">
              <option value="">Tất cả vai trò</option>
              <option value="Khách hàng">Khách hàng</option>
              <option value="Quản lý">Quản lý</option>
              <option value="Nhân viên">Nhân viên</option>
            </select>
            <select v-model="statusFilter" class="filter-select" @change="applyFilters">
              <option value="">Tất cả trạng thái</option>
              <option value="HOAT_DONG">Hoạt động</option>
              <option value="KHOA">Khóa</option>
              <option value="TAM_KHOA">Tạm thời</option>
              <option value="CHO_XAC_THUC">Chờ xác thực</option>
            </select>
          </div>
          <div class="search-box">
            <input type="text" placeholder="Tìm kiếm người dùng..." v-model="searchQuery" class="search-input"
              @input="applyFilters" />
            <span class="search-icon">🔍</span>
          </div>

        </div>
      </div>

      <div class="table-container">
        <table v-if="filteredUsers.length" class="data-table">
          <thead>
            <tr>
              <th class="th-stt">STT</th>
              <th class="th-username">Tên đăng nhập</th>
              <th class="th-role">Vai trò</th>
              <th class="th-status">Trạng thái</th>
              <th class="th-fullname">Họ và tên</th>
              <th class="th-email">Email</th>
              <th class="th-phone">Số điện thoại</th>
              <th class="th-dob">Ngày sinh</th>
              <th class="th-gender">Giới tính</th>
              <th class="th-address">Địa chỉ</th>
              <th class="th-actions">Chức năng</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, index) in paginatedUsers" :key="user.idUserAccount" class="table-row">
              <td class="td-stt">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
              <td class="td-username">
                <div class="user-info">
                  <div class="user-avatar">👤</div>
                  <div class="user-details">
                    <span class="username">{{ user.tenDangNhap }}</span>
                    <span class="user-created" v-if="user.ngayTao">
                      Tạo: {{ formatDate(user.ngayTao) }}
                    </span>
                  </div>
                </div>
              </td>
              <td class="td-role">
                <span class="role-badge" :class="getRoleClass(user.vaiTro)">
                  {{ user.vaiTro }}
                </span>
              </td>
              <td class="td-status">
                <span class="status-badge" :class="getStatusClass(user.trangThai)">
                  {{ getStatusLabel(user.trangThai) }}
                </span>
                <div class="status-actions" v-if="user.trangThai === 'HOAT_DONG'">
                  <button class="status-btn lock-btn" @click="toggleUserStatus(user)" title="Khóa tài khoản">
                    🔒
                  </button>
                </div>
                <div class="status-actions" v-else>
                  <button class="status-btn unlock-btn" @click="toggleUserStatus(user)" title="Mở khóa tài khoản">
                    🔓
                  </button>
                </div>
              </td>
              <td class="td-fullname">{{ user.hoTen || '-' }}</td>
              <td class="td-email">{{ user.email || '-' }}</td>
              <td class="td-phone">{{ user.soDienThoai || '-' }}</td>
              <td class="td-dob">{{ user.ngaySinh ? formatDate(user.ngaySinh) : '-' }}</td>
              <td class="td-gender">{{ user.gioiTinh || '-' }}</td>
              <td class="td-address">{{ user.diaChi || '-' }}</td>
              <td class="td-actions">
                <div class="action-buttons">
                  <button class="action-btn edit-btn" @click="editUser(user)" title="Chỉnh sửa">
                    <span class="action-icon">✏️</span>
                  </button>
                  <button v-if="ENABLE_ADMIN_RESET_PASSWORD" class="action-btn reset-btn" @click="resetPassword(user)"
                    title="Reset mật khẩu">
                    <span class="action-icon">🔑</span>
                  </button>
                  <button class="action-btn delete-btn" @click="handleDeleteUser(user)" title="Xóa">
                    <span class="action-icon">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 6l8 8M14 6l-8 8" stroke="white" stroke-width="2.2" stroke-linecap="round" />
                      </svg>
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else-if="searchQuery" class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>Không tìm thấy kết quả</h3>
          <p>Không có người dùng nào phù hợp với từ khóa "{{ searchQuery }}"</p>
        </div>

        <div v-else class="loading-state">
          <div class="loading-spinner"></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div class="pagination-section" v-if="totalPages > 1">
      <div class="pagination-info">
        <span class="pagination-text">
          Hiển thị {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, filteredUsers.length)
          }}
          trong tổng số {{ filteredUsers.length }} người dùng
        </span>
      </div>

      <div class="pagination-controls">
        <button @click="prevPage" :disabled="currentPage === 1" class="pagination-btn">
          <span class="pagination-icon">⬅️</span>
          <span class="pagination-text">Trước</span>
        </button>

        <div class="page-numbers">
          <button v-for="page in visiblePages" :key="page" @click="goToPage(page)"
            :class="['page-btn', { active: page === currentPage }]">
            {{ page }}
          </button>
        </div>

        <button @click="nextPage" :disabled="currentPage === totalPages" class="pagination-btn">
          <span class="pagination-text">Sau</span>
          <span class="pagination-icon">➡️</span>
        </button>
      </div>
    </div>

    <!-- Optional: gray box removed to avoid overlaying actions -->

    <!-- Modal Chỉnh sửa User -->
    <transition name="modal-fade" appear>
      <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
        <div class="modal-card modal-large" @mousedown.stop @selectstart.stop @click="preventModalClose">
          <h2>Chỉnh sửa người dùng</h2>
          <form @submit.prevent="submitEditForm">
            <div class="form-row">
              <div class="form-group">
                <label for="edit-username">Tên đăng nhập</label>
                <input id="edit-username" v-model="editForm.tenDangNhap" required :disabled="true" class="form-input" />
              </div>
              <div class="form-group">
                <label for="edit-role">Vai trò</label>
                <select id="edit-role" v-model="editForm.vaiTro" required :disabled="isLoading" class="form-select">
                  <option value="Khách hàng">Khách hàng</option>
                  <option value="Quản lý">Quản lý</option>
                  <option value="Nhân viên">Nhân viên</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="edit-hoTen">Họ và tên</label>
                <input id="edit-hoTen" v-model="editForm.hoTen" class="form-input" placeholder="Nhập họ và tên" />
              </div>
              <div class="form-group">
                <label for="edit-email">Email</label>
                <input id="edit-email" v-model="editForm.email" type="email" class="form-input"
                  placeholder="Nhập email" />
                <div v-if="emailError" class="error-message">{{ emailError }}</div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="edit-soDienThoai">Số điện thoại</label>
                <input id="edit-soDienThoai" v-model="editForm.soDienThoai" class="form-input"
                  placeholder="Nhập số điện thoại" />
                <div v-if="phoneError" class="error-message">{{ phoneError }}</div>
              </div>
              <div class="form-group">
                <label for="edit-ngaySinh">Ngày sinh</label>
                <input id="edit-ngaySinh" v-model="editForm.ngaySinh" type="date" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="edit-gioiTinh">Giới tính</label>
                <select id="edit-gioiTinh" v-model="editForm.gioiTinh" class="form-select">
                  <option value="">Chọn giới tính</option>
                  <!-- value phải trùng DB: Nam/Nu/Khac; label hiển thị có thể có dấu -->
                  <option value="Nam">Nam</option>
                  <option value="Nu">Nữ</option>
                  <option value="Khac">Khác</option>
                </select>
              </div>
              <div class="form-group">
                <label for="edit-status">Trạng thái</label>
                <select id="edit-status" v-model="editForm.trangThai" required :disabled="isLoading"
                  class="form-select">
                  <option value="HOAT_DONG">Hoạt động</option>
                  <option value="KHOA">Khóa</option>
                  <option value="CHO_XAC_THUC">Chờ xác thực</option>
                  <option value="TAM_KHOA">Tạm khóa</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="edit-diaChi">Địa chỉ</label>
              <textarea id="edit-diaChi" v-model="editForm.diaChi" class="form-textarea" placeholder="Nhập địa chỉ"
                rows="3"></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="closeEditModal" :disabled="isLoading">
                Hủy
              </button>
              <button type="submit" class="btn btn-primary" :disabled="isLoading" @click="submitEditForm">
                <span v-if="isLoading" class="loading-spinner-btn"></span>
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      </div>
    </transition>

    <!-- Modal Xác Nhận Xóa -->
    <transition name="modal-fade" appear>
      <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
        <div class="modal-card modal-danger">
          <h2>Xác nhận xóa</h2>
          <p>Bạn có chắc chắn muốn xóa tài khoản <b>{{ userToDelete?.tenDangNhap }}</b> không?</p>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="closeDeleteModal" :disabled="isLoading">Hủy</button>
            <button class="btn btn-danger" @click="confirmDeleteUser" :disabled="isLoading">
              <span v-if="isLoading" class="loading-spinner-btn"></span>
              Xóa
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Toast Notification -->
    <transition name="toast-fade" appear>
      <div v-if="toast.show" :class="['toast', toast.type]">
        {{ toast.message }}
      </div>
    </transition>

    <!-- Trash Modal -->
    <transition name="modal-fade" appear>
      <div v-if="showTrashModal" class="modal-overlay" @click.self="closeTrashModal">
        <div class="modal-card modal-large">
          <h2>Thùng rác</h2>
          <div class="form-row" style="margin-bottom:12px">
            <input class="form-input" placeholder="Tìm theo tên đăng nhập..." v-model="trashSearchQuery"
              @input="filterTrash" />
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Tên đăng nhập</th>
                  <th>Họ và tên</th>
                  <th>Email</th>
                  <th>Số điện thoại</th>
                  <th>Chức năng</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(u, idx) in filteredTrashUsers" :key="u.username">
                  <td>{{ idx + 1 }}</td>
                  <td>{{ u.username }}</td>
                  <td>{{ u.hoTen || '-' }}</td>
                  <td>{{ u.email || '-' }}</td>
                  <td>{{ u.soDienThoai || '-' }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="action-btn" title="Khôi phục" @click="restoreUser(u)">♻️</button>
                      <button class="action-btn delete-btn" title="Xóa vĩnh viễn"
                        @click="hardDeleteUser(u)">🗑️</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="closeTrashModal">Đóng</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { fetchUsers, fetchTrashUsers, restoreUserByUsername, hardDeleteUserByUsername, softDeleteUserByUsername, resetUserPassword, updateUserByAdminUsername } from '../services/userService'

const users = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
// Trash state
const showTrashModal = ref(false)
const trashUsers = ref([])
const trashSearchQuery = ref('')
const filteredTrashUsers = ref([])

// Computed properties
const filteredUsers = computed(() => {
  let filtered = users.value
  // Debug log giá trị thực tế
  console.log('DEBUG users:', users.value.map(u => ({ tenDangNhap: u.tenDangNhap, vaiTro: u.vaiTro, trangThai: u.trangThai })))
  console.log('DEBUG filter:', { role: roleFilter.value, status: statusFilter.value })
  // Search filter (null-safety)
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user =>
      (user.tenDangNhap && user.tenDangNhap.toLowerCase().includes(q)) ||
      (user.vaiTro && user.vaiTro.toLowerCase().includes(q))
    )
  }

  // Role filter (case-insensitive)
  if (roleFilter.value) {
    const target = String(roleFilter.value).toLowerCase()
    filtered = filtered.filter(user => String(user.vaiTro || '').toLowerCase() === target)
  }

  // Status filter
  if (statusFilter.value) {
    filtered = filtered.filter(user => user.trangThai === statusFilter.value)
  }

  return filtered
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / pageSize.value))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredUsers.value.slice(start, start + pageSize.value)
})

const activeUsers = computed(() =>
  users.value.filter(user => user.trangThai === 'HOAT_DONG').length
)

const adminUsers = computed(() =>
  users.value.filter(user => user.vaiTro === 'Quản lý').length
)

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Modal state
const isLoading = ref(false)
const showEditModal = ref(false)
const editForm = ref({
  idUserAccount: null,
  tenDangNhap: '',
  vaiTro: 'User',
  trangThai: 'HOAT_DONG',
  hoTen: '',
  email: '',
  soDienThoai: '',
  ngaySinh: '',
  gioiTinh: '',
  diaChi: ''
})

const showDeleteModal = ref(false)
const userToDelete = ref(null)

// Validation state
const emailError = ref('')
const phoneError = ref('')

// Toast state
const toast = ref({ show: false, message: '', type: '' })
let toastTimeout = null
// Flag dự phòng nếu cần ẩn/hiện sau này
const ENABLE_ADMIN_RESET_PASSWORD = true

// Methods
function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

function goToPage(page) {
  currentPage.value = page
}

function getRoleClass(role) {
  const roleClasses = {
    'Khách hàng': 'role-user',
    'Quản lý': 'role-manager',
    'Nhân viên': 'role-ticket',
  }
  return roleClasses[role] || 'role-default'
}

function getStatusClass(status) {
  const statusClasses = {
    'HOAT_DONG': 'status-active',
    'KHOA': 'status-inactive',
    'CHO_XAC_THUC': 'status-empty',
    'TAM_KHOA': 'status-inactive'
  }
  return statusClasses[status] || 'status-default'
}

function getStatusLabel(status) {
  if (status === 'HOAT_DONG') return 'Hoạt động'
  if (status === 'KHOA') return 'Khóa'
  if (status === 'CHO_XAC_THUC') return 'Chờ xác thực'
  if (status === 'TAM_KHOA') return 'Tạm khóa'
  return status
}

// Utility functions
function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('vi-VN')
}

function applyFilters() {
  currentPage.value = 1 // Reset to first page when filtering
}

function refreshData() {
  loadUsers()
}

function exportUsers() {
  // UTF-8 BOM để Excel hiển thị đúng tiếng Việt
  const csvContent = '\uFEFF' + generateCSV()
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `users_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function generateCSV() {
  const headers = ['STT', 'Tên đăng nhập', 'Vai trò', 'Trạng thái', 'Họ và tên', 'Email', 'Số điện thoại', 'Ngày sinh', 'Giới tính', 'Địa chỉ']
  const SEP = ';'
  function cell(v) {
    const text = (v ?? '').toString()
    return '"' + text.replace(/"/g, '""') + '"'
  }
  const rows = filteredUsers.value.map((user, index) => [
    cell(index + 1),
    cell(user.tenDangNhap || ''),
    cell(user.vaiTro || ''),
    cell(user.trangThai || ''),
    cell(user.hoTen || ''),
    cell(user.email || ''),
    cell(user.soDienThoai || ''),
    cell(user.ngaySinh ? formatDate(user.ngaySinh) : ''),
    cell(user.gioiTinh || ''),
    cell(user.diaChi || '')
  ])

  const headerLine = headers.map(cell).join(SEP)
  const dataLines = rows.map(row => row.join(SEP)).join('\n')
  return headerLine + '\n' + dataLines
}

// Edit user functions
function editUser(user) {
  const validStatuses = ['HOAT_DONG', 'KHOA', 'CHO_XAC_THUC', 'TAM_KHOA']
  const nextStatus = validStatuses.includes(user?.trangThai) ? user.trangThai : 'HOAT_DONG'
  editForm.value = {
    ...user,
    vaiTro: user?.vaiTro || 'Nhân viên',
    trangThai: nextStatus,
    hoTen: user?.hoTen || '',
    email: user?.email || '',
    soDienThoai: user?.soDienThoai || '',
    ngaySinh: user?.ngaySinh || '',
    gioiTinh: user?.gioiTinh || '',
    diaChi: user?.diaChi || ''
  }
  // Reset validation errors
  emailError.value = ''
  phoneError.value = ''
  // Đảm bảo input không bị disable khi mở modal
  isLoading.value = false
  showEditModal.value = true
}

function isCustomer(user) {
  const role = (user?.vaiTro || '').toLowerCase()
  return role === 'khách hàng' || role === 'khach hang' || role === 'user'
}

function closeEditModal() {
  showEditModal.value = false
  // Reset validation errors
  emailError.value = ''
  phoneError.value = ''
}

// Ngăn chặn đóng modal khi select text
function preventModalClose(event) {
  event.stopPropagation()
}

// Validation functions
function validateEmail(email) {
  if (!email) return ''
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return 'Email không hợp lệ'
  }
  // Check if email already exists for other users
  const existingUser = users.value.find(u =>
    u.email === email && u.tenDangNhap !== editForm.value.tenDangNhap
  )
  if (existingUser) {
    return 'Email đã được sử dụng bởi người dùng khác'
  }
  return ''
}

function validatePhone(phone) {
  if (!phone) return ''
  const phoneRegex = /^[0-9]{10,11}$/
  if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    return 'Số điện thoại phải có 10-11 chữ số'
  }
  // Check if phone already exists for other users
  const existingUser = users.value.find(u =>
    u.soDienThoai === phone && u.tenDangNhap !== editForm.value.tenDangNhap
  )
  if (existingUser) {
    return 'Số điện thoại đã được sử dụng bởi người dùng khác'
  }
  return ''
}

// Watch for validation
watch(() => editForm.value.email, (newEmail) => {
  emailError.value = validateEmail(newEmail)
})

watch(() => editForm.value.soDienThoai, (newPhone) => {
  phoneError.value = validatePhone(newPhone)
})

async function submitEditForm() {
  // Validate before submit
  emailError.value = validateEmail(editForm.value.email)
  phoneError.value = validatePhone(editForm.value.soDienThoai)

  if (emailError.value || phoneError.value) {
    showToast('Vui lòng kiểm tra lại thông tin!', 'error')
    return
  }

  isLoading.value = true
  try {
    // Payload theo quy tắc BE: khách hàng chỉ cho phép đổi trạng thái; nhân viên cho phép đổi vai trò + trạng thái
    const isCust = isCustomer(editForm.value)

    // Chuẩn hóa giới tính theo DB: Nam/Nu/Khac
    function normalizeGender(g) {
      if (!g) return undefined
      const s = (g + '').trim().toLowerCase()
      if (s === 'nam' || s === 'male') return 'Nam'
      if (s === 'nữ' || s === 'nu' || s === 'female') return 'Nu'
      return 'Khac'
    }

    // Đảm bảo ngày sinh dạng yyyy-MM-dd nếu là Date object/ISO
    function normalizeDate(d) {
      if (!d) return undefined
      try {
        const date = new Date(d)
        if (isNaN(date.getTime())) return d
        const y = date.getFullYear()
        const m = String(date.getMonth() + 1).padStart(2, '0')
        const dd = String(date.getDate()).padStart(2, '0')
        return `${y}-${m}-${dd}`
      } catch { return d }
    }

    let payload = isCust
      ? {
        trangThai: editForm.value.trangThai,
        hoTen: editForm.value.hoTen,
        email: editForm.value.email,
        soDienThoai: editForm.value.soDienThoai,
        ngaySinh: normalizeDate(editForm.value.ngaySinh),
        gioiTinh: normalizeGender(editForm.value.gioiTinh),
        diaChi: editForm.value.diaChi
      }
      : {
        hoTen: editForm.value.hoTen,
        email: editForm.value.email,
        soDienThoai: editForm.value.soDienThoai,
        ngaySinh: normalizeDate(editForm.value.ngaySinh),
        gioiTinh: normalizeGender(editForm.value.gioiTinh),
        diaChi: editForm.value.diaChi,
        vaiTro: editForm.value.vaiTro,
        trangThai: editForm.value.trangThai
      }

    // Validate trạng thái trước khi gửi
    const validStatuses = ['HOAT_DONG', 'KHOA', 'CHO_XAC_THUC', 'TAM_KHOA']
    if (!validStatuses.includes(payload.trangThai)) {
      payload = { ...payload, trangThai: 'HOAT_DONG' }
    }

    const username = (editForm.value.tenDangNhap || '')
      .toString()
      .trim()
      .replace(/:.*/, '')

    const response = await updateUserByAdminUsername(username, payload)
    console.log('✅ Cập nhật user thành công:', response.data)

    // Refresh data
    await loadUsers()
    showToast('Cập nhật thành công!', 'success')
    closeEditModal()
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật user:', error)
    console.error('❌ Error response:', error?.response?.data)
    console.error('❌ Error status:', error?.response?.status)
    console.error('❌ Error message:', error?.message)

    let msg = 'Có lỗi xảy ra khi cập nhật!'
    if (error?.response?.data?.message) {
      msg = error.response.data.message
    } else if (error?.response?.data?.error) {
      msg = error.response.data.error
    } else if (error?.message) {
      msg = error.message
    }

    showToast(msg, 'error')
  } finally {
    isLoading.value = false
  }
}

// User status management
async function toggleUserStatus(user) {
  const newStatus = user.trangThai === 'HOAT_DONG' ? 'KHOA' : 'HOAT_DONG'
  const action = newStatus !== 'HOAT_DONG' ? 'khóa' : 'mở khóa'

  if (!confirm(`Bạn có chắc chắn muốn ${action} tài khoản ${user.tenDangNhap}?`)) {
    return
  }

  isLoading.value = true
  try {
    // dùng endpoint theo username để đồng bộ quy tắc BE
    await updateUserByAdminUsername(user.tenDangNhap, { trangThai: newStatus })

    // Refresh data
    await loadUsers()
    showToast(`Đã ${action} tài khoản thành công!`, 'success')
  } catch (error) {
    console.error('❌ Lỗi khi thay đổi trạng thái:', error)
    showToast('Có lỗi xảy ra khi thay đổi trạng thái!', 'error')
  } finally {
    isLoading.value = false
  }
}

async function resetPassword(user) {
  if (!confirm(`Bạn có chắc chắn muốn reset mật khẩu cho tài khoản ${user.tenDangNhap}?`)) {
    return
  }

  isLoading.value = true
  try {
    const response = await resetUserPassword(user.tenDangNhap)
    const msg = response?.data?.message || response?.data || 'Reset mật khẩu thành công!'
    showToast(msg, 'success')
    const temp = response?.data?.tempPassword || response?.data?.password || response?.data?.newPassword
    if (temp) {
      // Hiển thị cho admin mật khẩu tạm (nếu BE trả về)
      setTimeout(() => {
        alert(`Mật khẩu tạm cho ${user.tenDangNhap}:\n${temp}\n\nHãy đăng nhập và đổi mật khẩu ngay.`)
      }, 50)
    }
  } catch (error) {
    console.error('❌ Lỗi khi reset mật khẩu:', error)
    const errMsg = error?.response?.data?.message || 'Có lỗi xảy ra khi reset mật khẩu!'
    showToast(errMsg, 'error')
  } finally {
    isLoading.value = false
  }
}

function handleDeleteUser(user) {
  userToDelete.value = user
  showDeleteModal.value = true
}

function closeDeleteModal() {
  showDeleteModal.value = false
}

async function confirmDeleteUser() {
  isLoading.value = true
  try {
    const username = (userToDelete.value?.tenDangNhap || '').toString().trim()
    const response = await softDeleteUserByUsername(username)
    console.log('✅ Xóa user thành công:', response.data)

    // Cập nhật lại danh sách từ server
    const refreshResponse = await fetchUsers()
    const list = Array.isArray(refreshResponse.data) ? refreshResponse.data.map(normalizeUser) : []
    users.value = list.filter(u => !u.daXoa)
    // Phản hồi UI ngay cả khi BE chưa lọc theo daXoa
    if (!users.value.length || users.value.some(u => u.tenDangNhap === username)) {
      users.value = users.value.filter(u => u.tenDangNhap !== username)
    }

    showToast('Xóa người dùng thành công!', 'success')
  } catch (error) {
    console.error('❌ Lỗi khi xóa user:', error)
    showToast('Có lỗi xảy ra khi xóa người dùng!', 'error')
  } finally {
    isLoading.value = false
    closeDeleteModal()
  }
}

function showToast(message, type = 'success') {
  toast.value = { show: true, message, type }
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => { toast.value.show = false }, 2500)
}

function showTrash() {
  openTrashModal()
}

async function openTrashModal() {
  try {
    const res = await fetchTrashUsers()
    trashUsers.value = Array.isArray(res.data) ? res.data : []
    filteredTrashUsers.value = trashUsers.value
    showTrashModal.value = true
  } catch (e) {
    console.error('❌ Lỗi khi tải thùng rác:', e)
    showToast('Không tải được thùng rác', 'error')
  }
}

function closeTrashModal() {
  showTrashModal.value = false
}

function filterTrash() {
  const q = (trashSearchQuery.value || '').toLowerCase()
  filteredTrashUsers.value = trashUsers.value.filter(u =>
    (u.username && u.username.toLowerCase().includes(q)) ||
    (u.hoTen && u.hoTen.toLowerCase().includes(q))
  )
}

async function restoreUser(u) {
  try {
    await restoreUserByUsername(u.username)
    showToast('Khôi phục thành công!', 'success')
    await openTrashModal() // reload trash list
    await loadUsers()      // reload main list
  } catch (e) {
    console.error('❌ Lỗi khôi phục:', e)
    showToast('Khôi phục thất bại', 'error')
  }
}

async function hardDeleteUser(u) {
  if (!confirm(`Xóa vĩnh viễn tài khoản ${u.username}?`)) return
  try {
    await hardDeleteUserByUsername(u.username)
    showToast('Đã xóa vĩnh viễn!', 'success')
    await openTrashModal()
  } catch (e) {
    console.error('❌ Lỗi xóa vĩnh viễn:', e)
    showToast('Xóa vĩnh viễn thất bại', 'error')
  }
}

async function loadUsers() {
  try {
    console.log('🔄 Đang gọi API fetchUsers...')
    const response = await fetchUsers()
    console.log('✅ Data User từ BE:', response.data)
    const list = Array.isArray(response.data) ? response.data.map(normalizeUser) : []
    // Ẩn user đã xóa mềm (daXoa=true) khỏi danh sách chính
    users.value = list.filter(u => !u.daXoa)
  } catch (error) {
    console.error('❌ Lỗi khi gọi API:', error)
    showToast('Lỗi khi tải dữ liệu từ server!', 'error')
    // Fallback với dữ liệu mẫu nếu API lỗi
    users.value = [
      { idUserAccount: 1, tenDangNhap: 'admin', vaiTro: 'QUẢN LÝ', trangThai: 'HOAT_DONG' },
      { idUserAccount: 2, tenDangNhap: 'user1', vaiTro: 'KHÁCH HÀNG', trangThai: 'HOAT_DONG' },
      { idUserAccount: 3, tenDangNhap: 'manager1', vaiTro: 'NHÂN VIÊN BÁN VÉ', trangThai: 'KHONG_HOAT_DONG' }
    ]
  }
}

// Chuẩn hóa dữ liệu user từ backend
function normalizeUser(user) {
  return {
    idUserAccount: user.idUserAccount || user.id || user.userId || null,
    tenDangNhap: user.tenDangNhap || user.username || user.userName || 'N/A',
    hoTen: user.hoTen || user.fullName || user.hoten || null,
    vaiTro: user.vaiTro || user.role || user.quyen || null,
    trangThai: user.trangThai || user.status || user.state || 'TRONG',
    daXoa: user.daXoa ?? user.deleted ?? false,
    email: user.email || null,
    soDienThoai: user.soDienThoai || user.phone || user.phoneNumber || null,
    ngaySinh: user.ngaySinh || user.birthDate || user.dateOfBirth || null,
    gioiTinh: user.gioiTinh || user.gender || user.sex || null,
    diaChi: user.diaChi || user.address || user.diachi || null,
    ngayTao: user.ngayTao || user.createdAt || user.createDate || null
  }
}

// Chuyển user từ định dạng FE -> payload API
function toApiUser(user) {
  return {
    id: user.idUserAccount ?? user.id ?? null,
    username: user.tenDangNhap,
    role: user.vaiTro,
    status: user.trangThai,
    email: user.email ?? undefined,
    createdAt: user.ngayTao ?? undefined
  }
}

// Lifecycle
onMounted(() => {
  loadUsers()
})

// Cleanup function để tránh memory leak
onUnmounted(() => {
  if (toastTimeout) {
    clearTimeout(toastTimeout)
  }
})
</script>

<style scoped>
.admin-page-container {
  padding-left: 0;
  margin-left: 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  width: 100%;
}

/* Header Section */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  background: white;
  padding: 20px 24px;
  border-radius: 0;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  width: 100%;
}

.header-content {
  flex: 1;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  margin: 0;
  color: #7f8c8d;
  font-size: 16px;
  font-weight: 400;
}

.header-actions.beautiful-actions {
  display: flex;
  gap: 18px;
  align-items: center;
}

.btn-refresh {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.4);
}

.btn-export {
  background: linear-gradient(135deg, #27ae60 0%, #229954 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(39, 174, 96, 0.4);
}

/* Buttons */
.btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.btn:hover::before {
  left: 100%;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
}

.btn-secondary {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

.btn-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.6);
}

/* Stats Section */
/* full width wrapper to the edges, excluding sidebar */
.admin-page-container>.stats-section,
.admin-page-container>.page-header,
.admin-page-container>.table-section {
  display: grid;
  width: calc(100vw - 260px);
  margin-left: 0;
  /* sát hẳn thanh bên trái */
}

.stats-section {
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #7f8c8d;
  margin-top: 4px;
}

/* Table Section */
.table-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
  overflow-y: hidden;
  margin-bottom: 12px;
  padding: 0;
  width: 100%;
}

.unified-container {
  width: calc(100vw - 260px);
  margin-left: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.below-box {
  width: 100%;
  background: #f3f4f6;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
  padding: 16px;
}

.table-section::-webkit-scrollbar {
  height: 8px;
}

.table-section::-webkit-scrollbar-thumb {
  background: #b2bec3;
  border-radius: 4px;
}

.table-section::-webkit-scrollbar-track {
  background: #f1f2f6;
}

/* Firefox */
.table-section {
  scrollbar-color: #b2bec3 #f1f2f6;
  scrollbar-width: thin;
}

@media (max-width: 1200px) {
  .table-section {
    width: 100vw;
    max-width: 100vw;
    margin-left: 0;
    border-radius: 0;
  }
}

@media (max-width: 900px) {

  .data-table th,
  .data-table td {
    padding: 12px 8px;
    font-size: 13px;
  }

  .action-btn {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }
}

@media (max-width: 768px) {
  .admin-page-container {
    padding: 16px;
  }

  .table-section {
    width: 100vw;
    max-width: 100vw;
    margin-left: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .data-table {
    min-width: 700px;
  }

  .table-section {
    overflow-x: auto;
  }
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 24px;
  border-bottom: 1px solid #ecf0f1;
}

.table-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.table-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.filters-section {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: border-color 0.2s;
}

.filter-select:focus {
  outline: none;
  border-color: #667eea;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  padding: 12px 16px 12px 44px;
  border: 2px solid #ecf0f1;
  border-radius: 12px;
  font-size: 14px;
  width: 300px;
  transition: all 0.3s ease;
  background: #f8f9fa;
  color: #222 !important;
  font-weight: 600 !important;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-icon {
  position: absolute;
  left: 16px;
  color: #7f8c8d;
  font-size: 16px;
}

/* Table */
.data-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.data-table th {
  background: #f8f9fa;
  padding: 18px 28px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #ecf0f1;
  font-size: 15px;
  position: sticky;
  top: 0;
  z-index: 2;
}

.data-table td {
  padding: 18px 28px;
  border-bottom: 1px solid #ecf0f1;
  color: #2c3e50;
  font-size: 15px;
  vertical-align: middle;
}

/* Alignment rules */
.th-stt,
.td-stt,
.th-role,
.td-role,
.th-status,
.td-status,
.th-phone,
.td-phone {
  text-align: center;
}

.th-username,
.td-username,
.th-email,
.td-email {
  text-align: left;
}

/* Column sizing */
.th-username {
  min-width: 160px;
}

.th-fullname {
  min-width: 180px;
}

.th-email {
  min-width: 200px;
}

.th-phone {
  min-width: 130px;
}

.th-dob {
  min-width: 120px;
}

.th-gender {
  min-width: 110px;
}

.th-address {
  min-width: 220px;
  max-width: 320px;
}

.td-address {
  max-width: 360px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.td-email {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.td-fullname {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-row {
  transition: all 0.3s ease;
}

.table-row:hover {
  background: #f8f9fa;
  transform: scale(1.01);
}

/* Zebra rows for better readability */
.data-table tbody tr:nth-child(even) {
  background: #fbfcfd;
}

/* User info */
.user-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-avatar {
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.10);
}

.username {
  font-weight: 600;
  font-size: 16px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-created {
  font-size: 12px;
  color: #7f8c8d;
  font-weight: 400;
}

/* Badges */
.role-badge,
.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.role-admin {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
}

.role-user {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.role-manager {
  background: linear-gradient(90deg, #feca57 0%, #ff9ff3 100%);
  color: #fff;
}

.role-ticket {
  background: linear-gradient(90deg, #f39c12 0%, #e67e22 100%);
  color: #fff;
}

.role-default {
  background: #ecf0f1;
  color: #7f8c8d;
}

.status-active {
  background: linear-gradient(90deg, #48dbfb 0%, #0abde3 100%);
  color: #fff;
}

.status-inactive {
  background: linear-gradient(90deg, #b2bec3 0%, #636e72 100%);
  color: #fff;
}

.status-empty {
  background: #ecf0f1;
  color: #7f8c8d;
}

.status-default {
  background: #ecf0f1;
  color: #7f8c8d;
}

/* Action buttons */
.action-buttons {
  display: flex;
  gap: 12px;
}

.status-actions {
  display: flex;
  gap: 4px;
  margin-top: 4px;
}

.status-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.lock-btn {
  background: #e74c3c;
  color: white;
}

.lock-btn:hover {
  background: #c0392b;
}

.unlock-btn {
  background: #27ae60;
  color: white;
}

.unlock-btn:hover {
  background: #229954;
}

.action-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 2px 8px rgba(44, 62, 80, 0.08);
  background: #f8f9fa;
}

.action-btn:hover {
  background: #e0e7ff;
  transform: scale(1.08);
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.13);
}

.edit-btn {
  color: #667eea;
}

.delete-btn {
  color: #ff6b6b;
}

.reset-btn {
  color: #f39c12;
}

/* Empty and Loading states */
.empty-state,
.loading-state {
  text-align: center;
  padding: 60px 20px;
  color: #7f8c8d;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #ecf0f1;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* Pagination */
.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px 32px;
  border-radius: 0;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  width: calc(100vw - 260px);
  margin-left: 0;
  /* sát thanh bên trái */
  margin-top: 12px;
}

.pagination-info {
  color: #7f8c8d;
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 2px solid #ecf0f1;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-2px);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 8px;
}

.page-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #ecf0f1;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.page-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.page-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: white;
}

/* Responsive Design */
@media (max-width: 768px) {
  .admin-page-container {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }

  .header-actions.beautiful-actions {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .btn-add-user,
  .btn-trash {
    width: 100%;
    justify-content: center;
    padding: 14px 0;
    font-size: 15px;
  }

  .stats-section {
    grid-template-columns: 1fr;
  }

  .table-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .search-input {
    width: 100%;
  }

  .pagination-section {
    flex-direction: column;
    gap: 16px;
  }

  .pagination-controls {
    flex-wrap: wrap;
    justify-content: center;
  }

  .modal-large {
    min-width: 95vw;
    max-width: 95vw;
    margin: 20px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(44, 62, 80, 0.45);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.modal-card {
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 8px 40px rgba(44, 62, 80, 0.18);
  padding: 32px 28px 24px;
  min-width: 320px;
  max-width: 95vw;
  animation: popIn 0.3s cubic-bezier(.4, 2, .6, 1);
  position: relative;
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
}

.modal-large {
  min-width: 600px;
  max-width: 90vw;
}

@keyframes popIn {
  from {
    transform: scale(0.85);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal-card h2 {
  margin-top: 0;
  margin-bottom: 18px;
  font-size: 22px;
  font-weight: 700;
  color: #2c3e50;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #34495e;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1.5px solid #ecf0f1;
  font-size: 15px;
  background: #fff;
  transition: border 0.2s;
  font-family: inherit;
  color: #2c3e50;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 18px;
}

.form-row .form-group {
  margin-bottom: 0;
}

.error-message {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 4px;
  font-weight: 500;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #667eea;
  outline: none;
  background: #fff;
  color: #2c3e50;
}

.form-group input:disabled {
  background: #f8f9fa;
  color: #6c757d;
  cursor: not-allowed;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: #adb5bd;
  opacity: 1;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 10px;
}

.btn-danger {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

.btn-danger:hover {
  background: linear-gradient(135deg, #ff5252 0%, #d32f2f 100%);
}

.loading-spinner-btn {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 3px solid #ecf0f1;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 6px;
  vertical-align: middle;
}

.modal-danger h2 {
  color: #ff5252;
}

/* Modal transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* Toast styles */
.toast {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  min-width: 220px;
  background: #fff;
  color: #2c3e50;
  padding: 16px 32px;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(44, 62, 80, 0.18);
  font-weight: 600;
  font-size: 15px;
  z-index: 2000;
  animation: popIn 0.3s;
}

.toast.success {
  border-left: 6px solid #28a745;
}

.toast.error {
  border-left: 6px solid #ff5252;
}

.toast.info {
  border-left: 6px solid #17a2b8;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.3s;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
}

.btn-trash .btn-icon.big {
  color: #fff;
  font-size: 1.5em;
  display: flex;
  align-items: center;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.12));
  margin-bottom: -2px;
}
</style>